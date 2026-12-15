import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_PRODUCTS,
  DEFAULT_SEO_PAGES,
  DEFAULT_SETTINGS,
} from '../shared/catalog';
import { calculateCartPricing } from '../shared/pricing';
import type {
  CartCalculation,
  CartItemInput,
  Coupon,
  OrderRecord,
  PageSeoConfig,
  Product,
  StoreSettings,
} from '../shared/types';

const CART_STORAGE_KEY = 'orthozing_cart_v1';

interface StoreContextValue {
  products: Product[];
  settings: StoreSettings;
  seoPages: PageSeoConfig[];
  loading: boolean;
  currentPath: string;
  navigate: (path: string) => void;
  cartItems: CartItemInput[];
  cartCalc: CartCalculation;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  appliedCoupon: Coupon | null;
  applyCouponCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
  clearCoupon: () => void;
  lastConfirmedOrder: OrderRecord | null;
  setLastConfirmedOrder: (order: OrderRecord | null) => void;
  refreshBootstrap: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadStoredCart(): CartItemInput[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => typeof item?.productId === 'string' && Number(item?.quantity) > 0)
      .map((item) => ({ productId: item.productId, quantity: Math.floor(Number(item.quantity)) }));
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [seoPages, setSeoPages] = useState<PageSeoConfig[]>(DEFAULT_SEO_PAGES);
  const [loading, setLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState<string>(
    () => window.location.pathname || '/'
  );
  const [cartItems, setCartItems] = useState<CartItemInput[]>(() => loadStoredCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<OrderRecord | null>(null);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) return;
      const data = (await res.json()) as {
        products?: Product[];
        settings?: StoreSettings;
        seoPages?: PageSeoConfig[];
      };
      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
      }
      if (data.settings) {
        setSettings(data.settings);
      }
      if (Array.isArray(data.seoPages) && data.seoPages.length > 0) {
        setSeoPages(data.seoPages);
      }
    } catch {
      // Keep bundled defaults if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const navigate = useCallback((targetPath: string) => {
    const normalized = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
    if (normalized !== window.location.pathname) {
      window.history.pushState({}, '', normalized);
      setCurrentPath(normalized);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const addToCart = useCallback(
    (productId: string, quantity = 1, openDrawer = true) => {
      const qtyToAdd = Math.max(1, Math.floor(quantity));
      setCartItems((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        if (existing) {
          return prev.map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity + qtyToAdd }
              : item
          );
        }
        return [...prev, { productId, quantity: qtyToAdd }];
      });
      if (openDrawer) {
        setCartOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const nextQty = Math.floor(quantity);
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: nextQty } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    setAppliedCoupon(null);
  }, []);

  const applyCouponCode = useCallback(
    async (code: string): Promise<{ ok: boolean; error?: string }> => {
      const clean = code.trim().toUpperCase();
      if (!clean) return { ok: false, error: 'Enter a coupon code.' };
      try {
        const res = await fetch('/api/coupons/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: clean, items: cartItems }),
        });
        const data = (await res.json()) as { coupon?: Coupon; error?: string };
        if (!res.ok || !data.coupon) {
          return { ok: false, error: data.error || 'Coupon cannot be applied.' };
        }
        setAppliedCoupon(data.coupon);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to validate coupon right now.' };
      }
    },
    [cartItems]
  );

  const clearCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const cartCalc = useMemo(
    () => calculateCartPricing(cartItems, products, settings, appliedCoupon),
    [cartItems, products, settings, appliedCoupon]
  );

  // Sync SEO meta tags, canonical URL, and Schema.org JSON-LD per route
  useEffect(() => {
    const cleanPath = currentPath.split('?')[0] || '/';
    const matchedProduct = cleanPath.startsWith('/products/')
      ? products.find((p) => `/products/${p.slug}` === cleanPath)
      : undefined;
    const matchedPage = seoPages.find((p) => p.path === cleanPath);

    const title = matchedProduct
      ? matchedProduct.seoTitle
      : matchedPage?.title ||
        (cleanPath === '/checkout'
          ? 'Checkout | OrthoZing'
          : cleanPath === '/admin'
            ? 'Store Admin | OrthoZing'
            : 'OrthoZing – Ayurvedic Joint & Muscle Care');

    const description = matchedProduct
      ? matchedProduct.seoDescription
      : matchedPage?.description ||
        'Ayurvedic formulations for knee & joint care, cartilage support, uric acid balance, and muscle relaxation by Brijgee Healthcare.';

    document.title = title;
    const setMeta = (selector: string, attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = value;
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    const origin = window.location.origin;
    const canonicalUrl = `${origin}${cleanPath}`;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

    // Structured data: Organization, WebSite, BreadcrumbList, and Product/Offer
    const schemas: Record<string, unknown>[] = [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'OrthoZing',
        legalName: settings.companyName,
        url: origin,
        email: settings.supportEmail,
        telephone: settings.supportPhone,
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'IN',
          streetAddress: settings.companyAddress,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'OrthoZing – Ayurvedic Joint & Muscle Care',
        url: origin,
      },
    ];

    if (cleanPath !== '/') {
      const crumbs = [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
      ];
      if (matchedProduct) {
        crumbs.push(
          { '@type': 'ListItem', position: 2, name: 'Shop', item: `${origin}/shop` },
          {
            '@type': 'ListItem',
            position: 3,
            name: matchedProduct.name,
            item: canonicalUrl,
          }
        );
      } else {
        crumbs.push({
          '@type': 'ListItem',
          position: 2,
          name: matchedPage?.label || title.split('|')[0].trim(),
          item: canonicalUrl,
        });
      }
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: crumbs,
      });
    }

    if (matchedProduct) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: matchedProduct.name,
        description: matchedProduct.oneLineDescription,
        image: `${origin}${matchedProduct.image}`,
        brand: { '@type': 'Brand', name: 'OrthoZing' },
        sku: matchedProduct.id.toUpperCase(),
        offers: {
          '@type': 'Offer',
          url: canonicalUrl,
          priceCurrency: 'INR',
          price: String(matchedProduct.price),
          availability:
            matchedProduct.stock > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          seller: { '@type': 'Organization', name: settings.companyName },
        },
      });
    }

    let ldEl = document.getElementById('orthozing-jsonld');
    if (!ldEl) {
      ldEl = document.createElement('script');
      ldEl.id = 'orthozing-jsonld';
      ldEl.setAttribute('type', 'application/ld+json');
      document.head.appendChild(ldEl);
    }
    ldEl.textContent = JSON.stringify(schemas);
  }, [currentPath, products, seoPages, settings]);

  // Optional Google Analytics 4 initialization when VITE_GA_MEASUREMENT_ID is configured
  useEffect(() => {
    const gaId = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();
    if (!gaId) return;
    if (!document.getElementById('oz-gtag-script')) {
      const script = document.createElement('script');
      script.id = 'oz-gtag-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);
    }
    const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    if (!w.gtag) {
      w.gtag = (...args: unknown[]) => {
        w.dataLayer?.push(args);
      };
      w.gtag('js', new Date());
    }
    w.gtag('config', gaId, { page_path: currentPath });
  }, [currentPath]);

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      settings,
      seoPages,
      loading,
      currentPath,
      navigate,
      cartItems,
      cartCalc,
      cartOpen,
      setCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      appliedCoupon,
      applyCouponCode,
      clearCoupon,
      lastConfirmedOrder,
      setLastConfirmedOrder,
      refreshBootstrap,
    }),
    [
      products,
      settings,
      seoPages,
      loading,
      currentPath,
      navigate,
      cartItems,
      cartCalc,
      cartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      appliedCoupon,
      applyCouponCode,
      clearCoupon,
      lastConfirmedOrder,
      refreshBootstrap,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
