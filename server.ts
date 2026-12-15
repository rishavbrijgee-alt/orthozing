import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  calculateCartPricing,
  validateIndianMobile,
  validatePinCode,
} from './src/shared/pricing';
import type {
  CartItemInput,
  Coupon,
  CustomerDetails,
  OrderRecord,
  OrderStatus,
  PageSeoConfig,
  PaymentMethod,
  Product,
  StoreSettings,
} from './src/shared/types';
import {
  createAdminToken,
  extractBearerToken,
  getAdminAuthMode,
  hashPassword,
  requireAdmin,
  verifyAdminToken,
  verifyEnvPasscode,
  verifyPassword,
} from './src/server/auth';
import { getStore, mutateStore, UPLOADS_DIR } from './src/server/store';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);

function sanitizeString(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function generateOrderId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `OZ-${y}${m}${d}-${suffix}`;
}

function publicSettings(settings: StoreSettings): StoreSettings {
  const keyId = (process.env.RAZORPAY_KEY_ID ?? '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET ?? '').trim();
  return {
    ...settings,
    razorpayConfigured: Boolean(keyId && keySecret),
    razorpayKeyId: keyId || undefined,
  };
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  // Serve validated admin-uploaded product images with strict path confinement
  app.get('/uploads/:filename', (req, res) => {
    const filename = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
      res.status(400).send('Invalid file name');
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).send('Not found');
      return;
    }
    res.sendFile(resolved);
  });

  // SEO: robots.txt & dynamic sitemap.xml
  app.get('/robots.txt', (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const db = getStore();
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const staticPaths = [
      '/',
      '/shop',
      '/about',
      '/contact',
      '/faqs',
      '/track-order',
      '/policies/shipping',
      '/policies/returns',
      '/policies/privacy',
      '/policies/terms',
    ];
    const productPaths = db.products
      .filter((p) => p.isActive)
      .map((p) => `/products/${p.slug}`);
    const urls = [...staticPaths, ...productPaths];
    const today = new Date().toISOString().split('T')[0];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(`${baseUrl}${u}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u === '/' || u.startsWith('/products/') ? 'weekly' : 'monthly'}</changefreq>
    <priority>${u === '/' ? '1.0' : u.startsWith('/products/') ? '0.9' : '0.7'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/bootstrap', (_req, res) => {
    const db = getStore();
    res.json({
      products: db.products.filter((p) => p.isActive),
      settings: publicSettings(db.settings),
      seoPages: db.seoPages,
    });
  });

  app.post('/api/coupons/validate', (req, res) => {
    const code = sanitizeString(req.body?.code, 40).toUpperCase();
    const items = Array.isArray(req.body?.items) ? (req.body.items as CartItemInput[]) : [];
    const db = getStore();
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!coupon) {
      res.status(404).json({ error: 'Invalid or inactive coupon code.' });
      return;
    }
    const calc = calculateCartPricing(items, db.products, db.settings, coupon);
    if (!calc.couponCode) {
      res.status(400).json({
        error: `Minimum post-offer merchandise value of ₹${coupon.minOrderValue} required for ${coupon.code}.`,
      });
      return;
    }
    res.json({ coupon, pricing: calc });
  });

  app.post('/api/orders', async (req, res) => {
    try {
      const body = req.body ?? {};
      const itemsInput = Array.isArray(body.items) ? (body.items as CartItemInput[]) : [];
      if (itemsInput.length === 0) {
        res.status(400).json({ error: 'Your cart is empty.' });
        return;
      }

      const customer: CustomerDetails = {
        fullName: sanitizeString(body.customer?.fullName, 120),
        mobile: sanitizeString(body.customer?.mobile, 15),
        email: sanitizeString(body.customer?.email, 160) || undefined,
        address: sanitizeString(body.customer?.address, 400),
        pinCode: sanitizeString(body.customer?.pinCode, 10),
        city: sanitizeString(body.customer?.city, 80),
        state: sanitizeString(body.customer?.state, 80),
      };

      if (customer.fullName.length < 2) {
        res.status(400).json({ error: 'Please enter a valid full name.' });
        return;
      }
      if (!validateIndianMobile(customer.mobile)) {
        res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
        return;
      }
      if (customer.address.length < 6) {
        res.status(400).json({ error: 'Please enter your complete delivery address.' });
        return;
      }
      if (!validatePinCode(customer.pinCode)) {
        res.status(400).json({ error: 'Please enter a valid 6-digit PIN code.' });
        return;
      }
      if (customer.city.length < 2 || customer.state.length < 2) {
        res.status(400).json({ error: 'Please enter both city and state.' });
        return;
      }

      const paymentMethod = sanitizeString(body.paymentMethod, 20) as PaymentMethod;
      if (!['UPI', 'CARD', 'NETBANKING', 'COD'].includes(paymentMethod)) {
        res.status(400).json({ error: 'Please choose a valid payment method.' });
        return;
      }

      const dbSnapshot = getStore();
      if (paymentMethod === 'COD' && !dbSnapshot.settings.codEnabled) {
        res.status(400).json({ error: 'Cash on Delivery is currently disabled.' });
        return;
      }

      const couponCode = sanitizeString(body.couponCode, 40).toUpperCase();
      const coupon = couponCode
        ? dbSnapshot.coupons.find((c) => c.code.toUpperCase() === couponCode && c.active)
        : undefined;

      const calc = calculateCartPricing(
        itemsInput,
        dbSnapshot.products,
        dbSnapshot.settings,
        coupon
      );

      if (calc.items.length === 0) {
        res.status(400).json({ error: 'No valid products found in cart.' });
        return;
      }

      for (const line of calc.items) {
        if (line.product.stock < line.quantity) {
          res.status(400).json({
            error: `Insufficient stock for ${line.product.name} (${line.product.stock} left).`,
          });
          return;
        }
      }

      const now = new Date().toISOString();
      const order: OrderRecord = {
        id: generateOrderId(),
        createdAt: now,
        updatedAt: now,
        customer,
        items: calc.items.map((line) => ({
          productId: line.product.id,
          slug: line.product.slug,
          name: line.product.name,
          packInfo: line.product.packInfo,
          unitPrice: line.product.price,
          quantity: line.quantity,
          lineTotal: line.lineTotal,
          image: line.product.image,
        })),
        pricing: {
          merchandiseSubtotal: calc.merchandiseSubtotal,
          autoDiscountAmount: calc.autoDiscountAmount,
          couponCode: calc.couponCode,
          couponDiscountAmount: calc.couponDiscountAmount,
          totalDiscount: calc.totalDiscount,
          postDiscountMerchandiseTotal: calc.postDiscountMerchandiseTotal,
          deliveryCharge: calc.deliveryCharge,
          finalPayable: calc.finalPayable,
        },
        paymentMethod,
        paymentStatus: paymentMethod === 'COD' ? 'COD Pending' : 'Paid',
        orderStatus: 'Confirmed',
        trackingNote:
          paymentMethod === 'COD'
            ? 'Order confirmed with Cash on Delivery.'
            : `Payment received via ${paymentMethod}. Order confirmed.`,
        statusHistory: [
          {
            status: 'Confirmed',
            timestamp: now,
            note: 'Order received and queued for Ayurvedic dispensary packing.',
          },
        ],
      };

      await mutateStore((db) => {
        for (const line of calc.items) {
          const prod = db.products.find((p) => p.id === line.product.id);
          if (prod) {
            prod.stock = Math.max(0, prod.stock - line.quantity);
          }
        }
        db.orders.unshift(order);
      });

      res.status(201).json({ order });
    } catch (err) {
      console.error('Order creation error:', err);
      res.status(500).json({ error: 'Unable to process order right now.' });
    }
  });

  // Razorpay integration endpoints (activated when RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET are configured)
  app.post('/api/payments/razorpay/create-order', async (req, res) => {
    const keyId = (process.env.RAZORPAY_KEY_ID ?? '').trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET ?? '').trim();
    if (!keyId || !keySecret) {
      res.json({ configured: false });
      return;
    }

    const itemsInput = Array.isArray(req.body?.items) ? (req.body.items as CartItemInput[]) : [];
    const couponCode = sanitizeString(req.body?.couponCode, 40).toUpperCase();
    const db = getStore();
    const coupon = couponCode
      ? db.coupons.find((c) => c.code.toUpperCase() === couponCode && c.active)
      : undefined;
    const calc = calculateCartPricing(itemsInput, db.products, db.settings, coupon);

    if (calc.finalPayable <= 0) {
      res.status(400).json({ error: 'Invalid order total.' });
      return;
    }

    try {
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(calc.finalPayable * 100),
          currency: 'INR',
          receipt: `oz_rcpt_${Date.now()}`,
        }),
      });
      if (!rzpRes.ok) {
        const text = await rzpRes.text();
        res.status(502).json({ error: 'Razorpay order creation failed.', details: text });
        return;
      }
      const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };
      res.json({
        configured: true,
        keyId,
        razorpayOrderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
      });
    } catch {
      res.status(502).json({ error: 'Unable to reach Razorpay API.' });
    }
  });

  app.post('/api/payments/razorpay/verify', async (req, res) => {
    const keySecret = (process.env.RAZORPAY_KEY_SECRET ?? '').trim();
    if (!keySecret) {
      res.status(400).json({ error: 'Razorpay is not configured on the server.' });
      return;
    }
    const orderId = sanitizeString(req.body?.orderId, 60);
    const razorpayOrderId = sanitizeString(req.body?.razorpay_order_id, 80);
    const razorpayPaymentId = sanitizeString(req.body?.razorpay_payment_id, 80);
    const razorpaySignature = sanitizeString(req.body?.razorpay_signature, 160);

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const sigBuf = Buffer.from(razorpaySignature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      res.status(400).json({ error: 'Payment signature verification failed.' });
      return;
    }

    await mutateStore((db) => {
      const order = db.orders.find((o) => o.id === orderId);
      if (order) {
        order.paymentStatus = 'Paid';
        order.razorpayOrderId = razorpayOrderId;
        order.razorpayPaymentId = razorpayPaymentId;
        order.updatedAt = new Date().toISOString();
      }
    });

    res.json({ verified: true });
  });

  // Track order (requires BOTH orderId and mobile for customer privacy)
  app.get('/api/orders/track', (req, res) => {
    const orderId = sanitizeString(req.query.orderId, 40).toUpperCase();
    const mobile = sanitizeString(req.query.mobile, 15);
    if (!orderId || !validateIndianMobile(mobile)) {
      res.status(400).json({ error: 'Please provide both a valid Order ID and 10-digit mobile number.' });
      return;
    }

    const db = getStore();
    const order = db.orders.find(
      (o) => o.id.toUpperCase() === orderId && o.customer.mobile === mobile
    );
    if (!order) {
      res.status(404).json({
        error: 'No matching order found. Please check your Order ID and mobile number.',
      });
      return;
    }

    res.json({ order });
  });

  app.post('/api/contact', async (req, res) => {
    const name = sanitizeString(req.body?.name, 100);
    const mobile = sanitizeString(req.body?.mobile, 15);
    const email = sanitizeString(req.body?.email, 140) || undefined;
    const subject = sanitizeString(req.body?.subject, 140);
    const message = sanitizeString(req.body?.message, 1500);

    if (name.length < 2 || !validateIndianMobile(mobile) || message.length < 5) {
      res.status(400).json({
        error: 'Please provide your name, a valid 10-digit mobile number, and a short message.',
      });
      return;
    }

    const submission = {
      id: `INQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      createdAt: new Date().toISOString(),
      name,
      mobile,
      email,
      subject: subject || 'Product Consultation / Support',
      message,
    };

    await mutateStore((db) => {
      db.contacts.unshift(submission);
    });

    res.status(201).json({ submission });
  });

  // --- Admin Auth & Protected Management Routes ---

  app.get('/api/admin/auth-status', (req, res) => {
    const mode = getAdminAuthMode();
    const authenticated = verifyAdminToken(extractBearerToken(req));
    res.json({ mode, authenticated });
  });

  app.post('/api/admin/setup', async (req, res) => {
    const mode = getAdminAuthMode();
    if (mode !== 'unclaimed') {
      res.status(409).json({ error: 'Admin password has already been configured.' });
      return;
    }
    const password = sanitizeString(req.body?.password, 128);
    if (password.length < 8) {
      res.status(400).json({ error: 'Choose an admin password of at least 8 characters.' });
      return;
    }

    const cred = hashPassword(password);
    await mutateStore((db) => {
      if (!db.adminCredential) {
        db.adminCredential = {
          salt: cred.salt,
          hash: cred.hash,
          claimedAt: new Date().toISOString(),
        };
      }
    });

    const token = createAdminToken();
    res.status(201).json({ token, mode: 'claimed' });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = sanitizeString(req.body?.password, 128);
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const mode = getAdminAuthMode();
    if (mode === 'unclaimed') {
      res.status(409).json({ error: 'Admin access has not been initialized yet.' });
      return;
    }

    if (mode === 'env') {
      const envCode = (process.env.ADMIN_PASSCODE ?? '').trim();
      if (!verifyEnvPasscode(password, envCode)) {
        res.status(401).json({ error: 'Incorrect admin password.' });
        return;
      }
      res.json({ token: createAdminToken() });
      return;
    }

    const db = getStore();
    if (
      !db.adminCredential ||
      !verifyPassword(password, db.adminCredential.salt, db.adminCredential.hash)
    ) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }

    res.json({ token: createAdminToken() });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const db = getStore();
    const totalRevenue = db.orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((acc, o) => acc + o.pricing.finalPayable, 0);
    const totalDiscountsGiven = db.orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((acc, o) => acc + o.pricing.totalDiscount, 0);
    const unitsSold = db.orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((acc, o) => acc + o.items.reduce((s, i) => s + i.quantity, 0), 0);

    const customerMap = new Map<
      string,
      {
        mobile: string;
        fullName: string;
        city: string;
        state: string;
        orderCount: number;
        totalSpent: number;
        lastOrderAt: string;
      }
    >();
    for (const order of db.orders) {
      const existing = customerMap.get(order.customer.mobile);
      if (existing) {
        existing.orderCount += 1;
        existing.totalSpent += order.orderStatus === 'Cancelled' ? 0 : order.pricing.finalPayable;
      } else {
        customerMap.set(order.customer.mobile, {
          mobile: order.customer.mobile,
          fullName: order.customer.fullName,
          city: order.customer.city,
          state: order.customer.state,
          orderCount: 1,
          totalSpent: order.orderStatus === 'Cancelled' ? 0 : order.pricing.finalPayable,
          lastOrderAt: order.createdAt,
        });
      }
    }

    res.json({
      products: db.products,
      settings: publicSettings(db.settings),
      coupons: db.coupons,
      seoPages: db.seoPages,
      orders: db.orders,
      contacts: db.contacts,
      customers: Array.from(customerMap.values()),
      metrics: {
        totalOrders: db.orders.length,
        totalRevenue,
        totalDiscountsGiven,
        unitsSold,
        averageOrderValue: db.orders.length > 0 ? Math.round(totalRevenue / db.orders.length) : 0,
      },
    });
  });

  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|jpg|png|webp|avif));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only valid JPEG, PNG, WebP, or AVIF images are accepted.' });
      return;
    }
    const mime = match[1];
    const base64 = match[2];
    const buffer = Buffer.from(base64, 'base64');
    if (buffer.byteLength > 2 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be 2 MB or smaller.' });
      return;
    }
    const extMap: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/avif': 'avif',
    };
    const ext = extMap[mime] || 'jpg';
    const filename = `product_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${filename}` });
  });

  app.post('/api/admin/products', requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const name = sanitizeString(body.name, 120);
    const slug = sanitizeString(body.slug, 80)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const price = Number(body.price);
    const stock = Math.max(0, Math.floor(Number(body.stock) || 0));

    if (!name || !slug || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Valid product name, slug, and positive price are required.' });
      return;
    }

    const db = getStore();
    if (db.products.some((p) => p.slug === slug || p.id === slug)) {
      res.status(409).json({ error: 'A product with this slug already exists.' });
      return;
    }

    const product: Product = {
      id: slug,
      slug,
      name,
      shortName: sanitizeString(body.shortName, 60) || name,
      tagline: sanitizeString(body.tagline, 180) || 'Ayurvedic Joint & Muscle Care',
      oneLineDescription:
        sanitizeString(body.oneLineDescription, 220) || 'Ayurvedic joint and muscle care formulation.',
      category: sanitizeString(body.category, 80) || 'Ayurvedic Care',
      concernLabel: sanitizeString(body.concernLabel, 80) || 'Joint Comfort',
      concernHeadline: sanitizeString(body.concernHeadline, 80) || 'Joint Comfort',
      price: Math.round(price),
      packInfo: sanitizeString(body.packInfo, 80) || '60 Tablets',
      format: ['Tablets', 'Capsules', 'Massage Oil'].includes(body.format) ? body.format : 'Tablets',
      image:
        sanitizeString(body.image, 300) ||
        '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.36.18_749014ce.jpeg',
      stock,
      eligibleForAutoOffer: body.eligibleForAutoOffer !== false,
      isActive: body.isActive !== false,
      problemHeadline: sanitizeString(body.problemHeadline, 180) || 'SUPPORT EVERYDAY MOBILITY.',
      problemIntro: sanitizeString(body.problemIntro, 500) || 'Thoughtful herbal support for joint and muscle comfort.',
      problemScenarios: Array.isArray(body.problemScenarios) ? body.problemScenarios : [],
      anatomyType: ['knee', 'cartilage', 'urate', 'muscle'].includes(body.anatomyType)
        ? body.anatomyType
        : 'knee',
      anatomyCaption: sanitizeString(body.anatomyCaption, 300) || 'Anatomical joint illustration.',
      productIntroHeadline: sanitizeString(body.productIntroHeadline, 140) || `MEET ${name.toUpperCase()}`,
      productIntroBody: sanitizeString(body.productIntroBody, 800) || 'Standardised Ayurvedic botanical blend.',
      productIntroHighlights: Array.isArray(body.productIntroHighlights) ? body.productIntroHighlights : [],
      ingredientsHeading: sanitizeString(body.ingredientsHeading, 120) || 'KEY INGREDIENTS',
      ingredientsSubheading: sanitizeString(body.ingredientsSubheading, 240) || 'Disclosed composition per serving.',
      ingredients: Array.isArray(body.ingredients) ? body.ingredients : [],
      dosageHeading: sanitizeString(body.dosageHeading, 120) || 'Product Information & Suggested Use',
      dosage: sanitizeString(body.dosage, 300) || 'Take 1 tablet twice daily after meals with lukewarm water.',
      storage: sanitizeString(body.storage, 200) || 'Store at room temperature.',
      precautions: Array.isArray(body.precautions)
        ? body.precautions
        : ['Keep out of reach of children.'],
      seoTitle: sanitizeString(body.seoTitle, 140) || `${name} | OrthoZing`,
      seoDescription: sanitizeString(body.seoDescription, 240) || 'Ayurvedic joint and muscle care.',
      seoKeywords: Array.isArray(body.seoKeywords) ? body.seoKeywords : ['OrthoZing'],
    };

    await mutateStore((store) => {
      store.products.push(product);
    });
    res.status(201).json({ product });
  });

  app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
    const id = sanitizeString(req.params.id, 80);
    const body = req.body ?? {};
    const updated = await mutateStore((db) => {
      const prod = db.products.find((p) => p.id === id);
      if (!prod) return null;

      if (typeof body.name === 'string' && body.name.trim()) prod.name = body.name.trim().slice(0, 120);
      if (typeof body.shortName === 'string' && body.shortName.trim())
        prod.shortName = body.shortName.trim().slice(0, 60);
      if (typeof body.oneLineDescription === 'string')
        prod.oneLineDescription = body.oneLineDescription.trim().slice(0, 240);
      if (typeof body.tagline === 'string') prod.tagline = body.tagline.trim().slice(0, 200);
      if (typeof body.packInfo === 'string') prod.packInfo = body.packInfo.trim().slice(0, 80);
      if (Number.isFinite(Number(body.price)) && Number(body.price) > 0)
        prod.price = Math.round(Number(body.price));
      if (Number.isFinite(Number(body.stock)) && Number(body.stock) >= 0)
        prod.stock = Math.floor(Number(body.stock));
      if (typeof body.eligibleForAutoOffer === 'boolean')
        prod.eligibleForAutoOffer = body.eligibleForAutoOffer;
      if (typeof body.isActive === 'boolean') prod.isActive = body.isActive;
      if (typeof body.image === 'string' && body.image.trim()) {
        const img = body.image.trim();
        if (
          img.startsWith('/uploads/') ||
          img.startsWith('/src/assets/') ||
          img.startsWith('/assets/')
        ) {
          prod.image = img;
        }
      }
      if (typeof body.productIntroBody === 'string')
        prod.productIntroBody = body.productIntroBody.trim().slice(0, 1200);
      if (typeof body.dosage === 'string') prod.dosage = body.dosage.trim().slice(0, 400);
      if (typeof body.storage === 'string') prod.storage = body.storage.trim().slice(0, 240);
      if (Array.isArray(body.ingredients)) prod.ingredients = body.ingredients;
      if (typeof body.seoTitle === 'string') prod.seoTitle = body.seoTitle.trim().slice(0, 160);
      if (typeof body.seoDescription === 'string')
        prod.seoDescription = body.seoDescription.trim().slice(0, 260);

      return prod;
    });

    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
    const id = sanitizeString(req.params.id, 50);
    const status = sanitizeString(req.body?.orderStatus, 30) as OrderStatus;
    const note = sanitizeString(req.body?.trackingNote, 240);
    if (!['Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }

    const updated = await mutateStore((db) => {
      const order = db.orders.find((o) => o.id === id);
      if (!order) return null;
      const now = new Date().toISOString();
      order.orderStatus = status;
      order.updatedAt = now;
      if (note) order.trackingNote = note;
      if (status === 'Delivered' && order.paymentMethod === 'COD') {
        order.paymentStatus = 'Paid';
      }
      order.statusHistory.push({
        status,
        timestamp: now,
        note: note || `Order status updated to ${status}.`,
      });
      return order;
    });

    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  });

  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const settings = await mutateStore((db) => {
      if (typeof body.autoOfferEnabled === 'boolean')
        db.settings.autoOfferEnabled = body.autoOfferEnabled;
      if (Number.isFinite(Number(body.autoOfferMinUnits)) && Number(body.autoOfferMinUnits) >= 1)
        db.settings.autoOfferMinUnits = Math.floor(Number(body.autoOfferMinUnits));
      if (Number.isFinite(Number(body.autoOfferDiscount)) && Number(body.autoOfferDiscount) >= 0)
        db.settings.autoOfferDiscount = Math.round(Number(body.autoOfferDiscount));
      if (typeof body.autoOfferStackable === 'boolean')
        db.settings.autoOfferStackable = body.autoOfferStackable;
      if (Number.isFinite(Number(body.deliveryFee)) && Number(body.deliveryFee) >= 0)
        db.settings.deliveryFee = Math.round(Number(body.deliveryFee));
      if (
        Number.isFinite(Number(body.freeDeliveryThreshold)) &&
        Number(body.freeDeliveryThreshold) >= 0
      )
        db.settings.freeDeliveryThreshold = Math.round(Number(body.freeDeliveryThreshold));
      if (typeof body.codEnabled === 'boolean') db.settings.codEnabled = body.codEnabled;
      if (typeof body.supportPhone === 'string' && body.supportPhone.trim())
        db.settings.supportPhone = body.supportPhone.trim().slice(0, 40);
      if (typeof body.supportWhatsApp === 'string' && body.supportWhatsApp.trim())
        db.settings.supportWhatsApp = body.supportWhatsApp.trim().slice(0, 20);
      if (typeof body.supportEmail === 'string' && body.supportEmail.trim())
        db.settings.supportEmail = body.supportEmail.trim().slice(0, 120);
      return db.settings;
    });
    res.json({ settings: publicSettings(settings) });
  });

  app.post('/api/admin/coupons', requireAdmin, async (req, res) => {
    const code = sanitizeString(req.body?.code, 30).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const discountType = req.body?.discountType === 'percent' ? 'percent' : 'flat';
    const discountValue = Math.round(Number(req.body?.discountValue) || 0);
    const minOrderValue = Math.max(0, Math.round(Number(req.body?.minOrderValue) || 0));
    const description = sanitizeString(req.body?.description, 180) || 'Store promotional coupon';

    if (!code || discountValue <= 0) {
      res.status(400).json({ error: 'Valid coupon code and positive discount value required.' });
      return;
    }

    const coupon: Coupon = {
      id: `cpn-${Date.now()}`,
      code,
      discountType,
      discountValue: discountType === 'percent' ? Math.min(90, discountValue) : discountValue,
      minOrderValue,
      active: req.body?.active !== false,
      description,
    };

    await mutateStore((db) => {
      db.coupons = db.coupons.filter((c) => c.code !== code);
      db.coupons.push(coupon);
    });
    res.status(201).json({ coupon });
  });

  app.patch('/api/admin/coupons/:id', requireAdmin, async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const updated = await mutateStore((db) => {
      const coupon = db.coupons.find((c) => c.id === id);
      if (!coupon) return null;
      if (typeof req.body?.active === 'boolean') coupon.active = req.body.active;
      return coupon;
    });
    if (!updated) {
      res.status(404).json({ error: 'Coupon not found.' });
      return;
    }
    res.json({ coupon: updated });
  });

  app.delete('/api/admin/coupons/:id', requireAdmin, async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    await mutateStore((db) => {
      db.coupons = db.coupons.filter((c) => c.id !== id);
    });
    res.json({ deleted: true });
  });

  app.put('/api/admin/seo', requireAdmin, async (req, res) => {
    const pages = Array.isArray(req.body?.seoPages) ? (req.body.seoPages as PageSeoConfig[]) : [];
    const updated = await mutateStore((db) => {
      for (const incoming of pages) {
        const existing = db.seoPages.find((p) => p.path === incoming.path);
        if (existing) {
          existing.title = sanitizeString(incoming.title, 160) || existing.title;
          existing.description = sanitizeString(incoming.description, 260) || existing.description;
          if (Array.isArray(incoming.keywords)) {
            existing.keywords = incoming.keywords
              .map((k) => sanitizeString(k, 60))
              .filter(Boolean);
          }
        }
      }
      return db.seoPages;
    });
    res.json({ seoPages: updated });
  });

  // Vite dev middleware or static production serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath, { maxAge: '1d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OrthoZing server running at http://localhost:${PORT}`);
  });
}

startServer();
