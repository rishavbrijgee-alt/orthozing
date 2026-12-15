import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Globe,
  Lock,
  LogOut,
  Package,
  Plus,
  Settings,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type {
  ContactSubmission,
  Coupon,
  OrderRecord,
  OrderStatus,
  PageSeoConfig,
  Product,
  StoreSettings,
} from '../shared/types';
import { ProductImage } from '../components/ProductImage';

interface AdminOverviewData {
  products: Product[];
  settings: StoreSettings;
  coupons: Coupon[];
  seoPages: PageSeoConfig[];
  orders: OrderRecord[];
  contacts: ContactSubmission[];
  customers: {
    mobile: string;
    fullName: string;
    city: string;
    state: string;
    orderCount: number;
    totalSpent: number;
    lastOrderAt: string;
  }[];
  metrics: {
    totalOrders: number;
    totalRevenue: number;
    totalDiscountsGiven: number;
    unitsSold: number;
    averageOrderValue: number;
  };
}

type AdminTab = 'reports' | 'orders' | 'products' | 'offers' | 'seo';

export function AdminPage() {
  const { refreshBootstrap } = useStore();
  const [authMode, setAuthMode] = useState<'loading' | 'unclaimed' | 'env' | 'claimed'>('loading');
  const [token, setToken] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [tab, setTab] = useState<AdminTab>('reports');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Editable states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [creatingNewProduct, setCreatingNewProduct] = useState(false);
  const [newProd, setNewProd] = useState({
    name: '',
    slug: '',
    shortName: '',
    price: 299,
    stock: 50,
    packInfo: '60 Tablets',
    format: 'Tablets' as Product['format'],
    oneLineDescription: '',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.36.18_749014ce.jpeg',
  });
  const [settingsForm, setSettingsForm] = useState<StoreSettings | null>(null);
  const [seoForm, setSeoForm] = useState<PageSeoConfig[]>([]);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountType: 'flat' as 'flat' | 'percent',
    discountValue: 50,
    minOrderValue: 500,
    description: '',
  });

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((data: { mode: 'unclaimed' | 'env' | 'claimed' }) => {
        setAuthMode(data.mode);
      })
      .catch(() => setAuthMode('claimed'));
  }, []);

  const loadOverview = useCallback(async (authToken: string) => {
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as AdminOverviewData;
      setOverview(data);
      setSettingsForm(data.settings);
      setSeoForm(data.seoPages);
    } catch {
      setErrorMessage('Failed to load admin overview.');
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadOverview(token);
    }
  }, [token, loadOverview]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (authMode === 'unclaimed') {
      if (passwordInput.length < 8) {
        setAuthError('Please choose a password of at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = authMode === 'unclaimed' ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setToken(data.token);
      setPasswordInput('');
      setConfirmPassword('');
      if (authMode === 'unclaimed') setAuthMode('claimed');
    } catch {
      setAuthError('Network error during sign-in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setErrorMessage(null);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleOrderStatusChange = async (orderId: string, orderStatus: OrderStatus) => {
    if (!token) return;
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ orderStatus }),
    });
    if (res.ok) {
      await loadOverview(token);
      notify(`Order ${orderId} updated to ${orderStatus}.`);
    }
  };

  const handleImageUpload = async (
    file: File,
    onUrl: (url: string) => void
  ) => {
    if (!token) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (res.ok && data.url) {
        onUrl(data.url);
        notify('Product image uploaded.');
      } else {
        setErrorMessage(data.error || 'Image upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingProduct) return;
    const res = await fetch(`/api/admin/products/${encodeURIComponent(editingProduct.id)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(editingProduct),
    });
    if (res.ok) {
      setEditingProduct(null);
      await loadOverview(token);
      await refreshBootstrap();
      notify('Product updated successfully.');
    } else {
      setErrorMessage('Failed to update product.');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newProd),
    });
    const data = (await res.json()) as { error?: string };
    if (res.ok) {
      setCreatingNewProduct(false);
      setNewProd({
        name: '',
        slug: '',
        shortName: '',
        price: 299,
        stock: 50,
        packInfo: '60 Tablets',
        format: 'Tablets',
        oneLineDescription: '',
        image: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.36.18_749014ce.jpeg',
      });
      await loadOverview(token);
      await refreshBootstrap();
      notify('New product created.');
    } else {
      setErrorMessage(data.error || 'Could not create product.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !settingsForm) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      await loadOverview(token);
      await refreshBootstrap();
      notify('Offer and delivery settings saved.');
    } else {
      setErrorMessage('Could not update settings.');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newCoupon),
    });
    if (res.ok) {
      setNewCoupon({
        code: '',
        discountType: 'flat',
        discountValue: 50,
        minOrderValue: 500,
        description: '',
      });
      await loadOverview(token);
      notify('Coupon saved.');
    } else {
      setErrorMessage('Could not save coupon.');
    }
  };

  const handleToggleCoupon = async (coupon: Coupon) => {
    if (!token) return;
    await fetch(`/api/admin/coupons/${encodeURIComponent(coupon.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ active: !coupon.active }),
    });
    await loadOverview(token);
  };

  const handleDeleteCoupon = async (couponId: string) => {
    if (!token) return;
    await fetch(`/api/admin/coupons/${encodeURIComponent(couponId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await loadOverview(token);
  };

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const res = await fetch('/api/admin/seo', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ seoPages: seoForm }),
    });
    if (res.ok) {
      await loadOverview(token);
      await refreshBootstrap();
      notify('SEO titles and meta descriptions updated.');
    }
  };

  // Auth Gate
  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-[#DCE2D8] rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5 text-[#163024]">
            <Lock className="w-5 h-5" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-[#14231B]">
              {authMode === 'unclaimed' ? 'Claim Store Admin Access' : 'OrthoZing Store Admin'}
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-[#526258]">
            {authMode === 'unclaimed'
              ? 'First-time setup: choose an owner password (8+ characters) to secure the OrthoZing admin dashboard.'
              : 'Sign in with your administrator passcode to manage products, orders, offers, and SEO.'}
          </p>

          {authError && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-pw" className="block text-xs font-medium text-[#14231B] mb-1.5">
                {authMode === 'unclaimed' ? 'Create Owner Password' : 'Admin Password'}
              </label>
              <input
                id="admin-pw"
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
              />
            </div>

            {authMode === 'unclaimed' && (
              <div>
                <label htmlFor="admin-pw-confirm" className="block text-xs font-medium text-[#14231B] mb-1.5">
                  Confirm Owner Password
                </label>
                <input
                  id="admin-pw-confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting || authMode === 'loading'}
              className="w-full py-3 rounded-lg bg-[#163024] hover:bg-[#0F231A] text-white text-sm font-semibold"
            >
              {authSubmitting
                ? 'Verifying...'
                : authMode === 'unclaimed'
                  ? 'Set Owner Password & Enter'
                  : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#DCE2D8]">
        <div>
          <p className="text-xs font-medium text-[#4F6554]">Brijgee Healthcare Operations</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
            OrthoZing Owner Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setToken(null)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#DCE2D8] bg-white text-xs font-semibold text-[#14231B] hover:bg-[#EFF2EC] self-start"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Admin Sections">
        {[
          { id: 'reports' as const, label: 'Sales & Reports', icon: BarChart3 },
          { id: 'orders' as const, label: 'Orders & Customers', icon: ShoppingCart },
          { id: 'products' as const, label: 'Products & Stock', icon: Package },
          { id: 'offers' as const, label: 'Offers, Shipping & Coupons', icon: Settings },
          { id: 'seo' as const, label: 'SEO Manager', icon: Globe },
        ].map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                active
                  ? 'bg-[#163024] text-white'
                  : 'bg-white border border-[#DCE2D8] text-[#14231B] hover:bg-[#EFF2EC]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-[#EFF2EC] border border-[#163024]/25 text-xs sm:text-sm text-[#163024] font-medium">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800">
          {errorMessage}
        </div>
      )}

      {!overview ? (
        <p className="text-sm text-[#526258]">Loading store data...</p>
      ) : (
        <>
          {/* TAB 1: SALES & REPORTS */}
          {tab === 'reports' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Revenue', val: `₹${overview.metrics.totalRevenue}` },
                  { label: 'Total Orders', val: String(overview.metrics.totalOrders) },
                  { label: 'Units Sold', val: String(overview.metrics.unitsSold) },
                  { label: 'Auto/Promo Discounts', val: `₹${overview.metrics.totalDiscountsGiven}` },
                  { label: 'Avg Order Value', val: `₹${overview.metrics.averageOrderValue}` },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-[#DCE2D8] rounded-xl p-4 space-y-1">
                    <p className="text-xs text-[#526258]">{kpi.label}</p>
                    <p className="text-2xl font-mono-num font-bold text-[#14231B]">{kpi.val}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#DCE2D8] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#14231B] font-sans">
                  Inventory &amp; Sales Breakdown
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#DCE2D8] text-[#526258]">
                        <th className="py-2 pr-4 font-medium">Product</th>
                        <th className="py-2 pr-4 font-medium">Price</th>
                        <th className="py-2 pr-4 font-medium">Stock</th>
                        <th className="py-2 pr-4 font-medium">Units Ordered</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFF2EC]">
                      {overview.products.map((prod) => {
                        const units = overview.orders
                          .filter((o) => o.orderStatus !== 'Cancelled')
                          .flatMap((o) => o.items)
                          .filter((i) => i.productId === prod.id)
                          .reduce((s, i) => s + i.quantity, 0);
                        return (
                          <tr key={prod.id}>
                            <td className="py-2.5 pr-4 font-medium text-[#14231B]">{prod.name}</td>
                            <td className="py-2.5 pr-4 font-mono-num">₹{prod.price}</td>
                            <td className="py-2.5 pr-4 font-mono-num">{prod.stock}</td>
                            <td className="py-2.5 pr-4 font-mono-num">{units}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-[#DCE2D8] rounded-xl p-6 space-y-3">
                <h2 className="text-base font-semibold text-[#14231B] font-sans">
                  Customer Inquiries ({overview.contacts.length})
                </h2>
                {overview.contacts.length === 0 ? (
                  <p className="text-xs text-[#526258]">No inquiries received yet.</p>
                ) : (
                  <div className="space-y-2">
                    {overview.contacts.map((c) => (
                      <div key={c.id} className="border border-[#DCE2D8] rounded-lg p-3 text-xs space-y-1">
                        <div className="flex justify-between font-semibold text-[#14231B]">
                          <span>
                            {c.name} · {c.mobile}
                          </span>
                          <span className="font-mono-num text-[#4F6554]">{c.id}</span>
                        </div>
                        <p className="text-[#526258]">{c.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ORDERS & CUSTOMERS */}
          {tab === 'orders' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#DCE2D8] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#14231B] font-sans">
                  Orders ({overview.orders.length})
                </h2>
                {overview.orders.length === 0 ? (
                  <p className="text-sm text-[#526258]">
                    No orders placed yet. Orders completed through checkout appear here immediately.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {overview.orders.map((order) => (
                      <div
                        key={order.id}
                        className="border border-[#DCE2D8] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#14231B]">
                            <span className="font-mono-num">{order.id}</span>
                            <span className="text-[#526258] font-normal">·</span>
                            <span>{order.customer.fullName}</span>
                            <span className="text-xs font-mono-num text-[#4F6554]">
                              ({order.customer.mobile})
                            </span>
                          </div>
                          <p className="text-xs text-[#526258]">
                            {order.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                          </p>
                          <p className="text-xs text-[#526258]">
                            {order.customer.city}, {order.customer.state} – {order.customer.pinCode} ·{' '}
                            {order.paymentMethod} ({order.paymentStatus})
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-sm font-mono-num font-bold text-[#14231B]">
                            ₹{order.pricing.finalPayable}
                          </span>
                          <label htmlFor={`status-${order.id}`} className="sr-only">
                            Update status for {order.id}
                          </label>
                          <select
                            id={`status-${order.id}`}
                            value={order.orderStatus}
                            onChange={(e) =>
                              handleOrderStatusChange(order.id, e.target.value as OrderStatus)
                            }
                            className="px-3 py-2 text-xs font-semibold rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                          >
                            {(['Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'] as const).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#DCE2D8] rounded-xl p-6 space-y-3">
                <h2 className="text-base font-semibold text-[#14231B] font-sans">
                  Customer Directory ({overview.customers.length})
                </h2>
                {overview.customers.length === 0 ? (
                  <p className="text-xs text-[#526258]">Customer records appear after checkout orders.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[#DCE2D8] text-[#526258]">
                          <th className="py-2 pr-4 font-medium">Customer</th>
                          <th className="py-2 pr-4 font-medium">Mobile</th>
                          <th className="py-2 pr-4 font-medium">Location</th>
                          <th className="py-2 pr-4 font-medium">Orders</th>
                          <th className="py-2 pr-4 font-medium">Total Spent</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFF2EC]">
                        {overview.customers.map((c) => (
                          <tr key={c.mobile}>
                            <td className="py-2 pr-4 font-medium">{c.fullName}</td>
                            <td className="py-2 pr-4 font-mono-num">{c.mobile}</td>
                            <td className="py-2 pr-4">
                              {c.city}, {c.state}
                            </td>
                            <td className="py-2 pr-4 font-mono-num">{c.orderCount}</td>
                            <td className="py-2 pr-4 font-mono-num">₹{c.totalSpent}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: PRODUCTS & STOCK */}
          {tab === 'products' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-semibold text-[#14231B] font-sans">
                  Catalogue ({overview.products.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setCreatingNewProduct((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#163024] text-white text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add Product</span>
                </button>
              </div>

              {creatingNewProduct && (
                <form
                  onSubmit={handleCreateProduct}
                  className="bg-white border border-[#DCE2D8] rounded-xl p-6 space-y-4"
                >
                  <h3 className="text-sm font-semibold text-[#14231B]">New Ayurvedic Product</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      required
                      placeholder="Product Name"
                      value={newProd.name}
                      onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                      className="px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="URL Slug (e.g. joint-tea)"
                      value={newProd.slug}
                      onChange={(e) => setNewProd({ ...newProd, slug: e.target.value })}
                      className="px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                    <input
                      type="number"
                      required
                      min={1}
                      placeholder="Price (₹)"
                      value={newProd.price}
                      onChange={(e) => setNewProd({ ...newProd, price: Number(e.target.value) })}
                      className="px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                    <input
                      type="number"
                      required
                      min={0}
                      placeholder="Stock"
                      value={newProd.stock}
                      onChange={(e) => setNewProd({ ...newProd, stock: Number(e.target.value) })}
                      className="px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                    <input
                      type="text"
                      placeholder="Pack Info"
                      value={newProd.packInfo}
                      onChange={(e) => setNewProd({ ...newProd, packInfo: e.target.value })}
                      className="px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                    <select
                      value={newProd.format}
                      onChange={(e) =>
                        setNewProd({ ...newProd, format: e.target.value as Product['format'] })
                      }
                      className="px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    >
                      <option value="Tablets">Tablets</option>
                      <option value="Capsules">Capsules</option>
                      <option value="Massage Oil">Massage Oil</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="One-line description"
                    value={newProd.oneLineDescription}
                    onChange={(e) =>
                      setNewProd({ ...newProd, oneLineDescription: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#C87A19] text-white text-xs font-semibold"
                    >
                      Create Product
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreatingNewProduct(false)}
                      className="px-4 py-2 rounded-lg border border-[#DCE2D8] text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {overview.products.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-white border border-[#DCE2D8] rounded-xl p-4 flex gap-4 items-center justify-between"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <ProductImage
                        src={prod.image}
                        alt={prod.name}
                        className="w-16 h-16 rounded-lg object-contain bg-white p-1 border border-[#DCE2D8] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#14231B] truncate">{prod.name}</p>
                        <p className="text-xs text-[#526258] font-mono-num">
                          ₹{prod.price} · Stock: {prod.stock} · {prod.isActive ? 'Active' : 'Hidden'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(structuredClone(prod))}
                      className="px-3.5 py-2 rounded-lg border border-[#DCE2D8] text-xs font-semibold hover:bg-[#EFF2EC] shrink-0"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>

              {editingProduct && (
                <form
                  onSubmit={handleSaveProduct}
                  className="bg-white border border-[#163024] rounded-2xl p-6 space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#14231B]">
                      Editing: {editingProduct.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="text-xs text-[#526258] underline"
                    >
                      Close
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="edit-prod-name" className="block text-xs font-medium mb-1">
                        Product Name
                      </label>
                      <input
                        id="edit-prod-name"
                        type="text"
                        value={editingProduct.name}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-prod-price" className="block text-xs font-medium mb-1">
                        Price (₹)
                      </label>
                      <input
                        id="edit-prod-price"
                        type="number"
                        min={1}
                        value={editingProduct.price}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            price: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-prod-stock" className="block text-xs font-medium mb-1">
                        Stock
                      </label>
                      <input
                        id="edit-prod-stock"
                        type="number"
                        min={0}
                        value={editingProduct.stock}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            stock: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">One-Line Description</label>
                      <input
                        type="text"
                        value={editingProduct.oneLineDescription}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            oneLineDescription: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Upload Product Image</label>
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#DCE2D8] bg-[#FAF8F4] text-xs font-medium cursor-pointer hover:bg-[#EFF2EC]">
                        <Upload className="w-4 h-4" aria-hidden="true" />
                        <span>Choose Image File</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleImageUpload(file, (url) =>
                                setEditingProduct((prev) => (prev ? { ...prev, image: url } : prev))
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Suggested Use / Dosage</label>
                      <textarea
                        rows={2}
                        value={editingProduct.dosage}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, dosage: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">SEO Title</label>
                      <input
                        type="text"
                        value={editingProduct.seoTitle}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, seoTitle: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-6 text-xs">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editingProduct.eligibleForAutoOffer}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            eligibleForAutoOffer: e.target.checked,
                          })
                        }
                      />
                      <span>Eligible for Buy-2 Automatic Discount</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editingProduct.isActive}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, isActive: e.target.checked })
                        }
                      />
                      <span>Visible on Storefront</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#C87A19] text-white text-xs font-semibold"
                  >
                    Save Product Changes
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 4: OFFERS, SHIPPING & COUPONS */}
          {tab === 'offers' && settingsForm && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleSaveSettings}
                className="lg:col-span-7 bg-white border border-[#DCE2D8] rounded-xl p-6 space-y-4"
              >
                <h2 className="text-base font-semibold text-[#14231B] font-sans">
                  Automatic Offer &amp; Shipping Rules
                </h2>

                <div className="flex flex-wrap gap-6 text-sm">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settingsForm.autoOfferEnabled}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, autoOfferEnabled: e.target.checked })
                      }
                    />
                    <span>Enable Automatic Multi-Unit Offer</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settingsForm.autoOfferStackable}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, autoOfferStackable: e.target.checked })
                      }
                    />
                    <span>Stack Offer Repeatedly</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settingsForm.codEnabled}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, codEnabled: e.target.checked })
                      }
                    />
                    <span>Cash on Delivery Enabled</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cfg-min-units" className="block text-xs font-medium mb-1">
                      Min Units for Offer
                    </label>
                    <input
                      id="cfg-min-units"
                      type="number"
                      min={1}
                      value={settingsForm.autoOfferMinUnits}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          autoOfferMinUnits: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-auto-discount" className="block text-xs font-medium mb-1">
                      Auto Discount (₹)
                    </label>
                    <input
                      id="cfg-auto-discount"
                      type="number"
                      min={0}
                      value={settingsForm.autoOfferDiscount}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          autoOfferDiscount: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-delivery-fee" className="block text-xs font-medium mb-1">
                      Delivery Fee (₹)
                    </label>
                    <input
                      id="cfg-delivery-fee"
                      type="number"
                      min={0}
                      value={settingsForm.deliveryFee}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, deliveryFee: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-free-threshold" className="block text-xs font-medium mb-1">
                      Free Delivery Threshold (₹)
                    </label>
                    <input
                      id="cfg-free-threshold"
                      type="number"
                      min={0}
                      value={settingsForm.freeDeliveryThreshold}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          freeDeliveryThreshold: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#DCE2D8] text-xs text-[#526258]">
                  Razorpay Gateway Status:{' '}
                  <strong className="text-[#14231B]">
                    {settingsForm.razorpayConfigured
                      ? `Connected (${settingsForm.razorpayKeyId})`
                      : 'Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in Secrets to enable live Razorpay modal'}
                  </strong>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#163024] text-white text-xs font-semibold"
                >
                  Save Rules &amp; Shipping
                </button>
              </form>

              <div className="lg:col-span-5 bg-white border border-[#DCE2D8] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#14231B] font-sans">
                  Optional Promo Coupons
                </h2>
                <div className="space-y-2">
                  {overview.coupons.map((cpn) => (
                    <div
                      key={cpn.id}
                      className="border border-[#DCE2D8] rounded-lg p-3 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-mono-num font-bold text-[#14231B]">
                          {cpn.code} · {cpn.discountType === 'flat' ? `₹${cpn.discountValue}` : `${cpn.discountValue}%`} off
                        </p>
                        <p className="text-[#526258]">Min ₹{cpn.minOrderValue}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleCoupon(cpn)}
                          className="px-2.5 py-1 rounded border border-[#DCE2D8]"
                        >
                          {cpn.active ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCoupon(cpn.id)}
                          aria-label={`Delete coupon ${cpn.code}`}
                          className="p-1 text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleCreateCoupon} className="space-y-3 pt-3 border-t border-[#DCE2D8]">
                  <p className="text-xs font-semibold text-[#14231B]">Add Coupon</p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="CODE"
                      value={newCoupon.code}
                      onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                      className="px-3 py-2 text-xs font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                    <input
                      type="number"
                      required
                      min={1}
                      placeholder="Value"
                      value={newCoupon.discountValue}
                      onChange={(e) =>
                        setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })
                      }
                      className="px-3 py-2 text-xs font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-[#C87A19] text-white text-xs font-semibold"
                  >
                    Save Coupon
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 5: SEO MANAGER */}
          {tab === 'seo' && (
            <form
              onSubmit={handleSaveSeo}
              className="bg-white border border-[#DCE2D8] rounded-xl p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[#14231B] font-sans">
                  Page SEO Titles &amp; Meta Descriptions
                </h2>
                <div className="flex gap-3 text-xs">
                  <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="underline text-[#163024]">
                    View sitemap.xml
                  </a>
                  <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="underline text-[#163024]">
                    View robots.txt
                  </a>
                </div>
              </div>

              <div className="space-y-4">
                {seoForm.map((page, index) => (
                  <div key={page.path} className="border border-[#DCE2D8] rounded-xl p-4 space-y-3">
                    <p className="text-xs font-mono-num font-semibold text-[#4F6554]">
                      {page.label} ({page.path})
                    </p>
                    <input
                      type="text"
                      value={page.title}
                      onChange={(e) => {
                        const next = [...seoForm];
                        next[index] = { ...next[index], title: e.target.value };
                        setSeoForm(next);
                      }}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                    <textarea
                      rows={2}
                      value={page.description}
                      onChange={(e) => {
                        const next = [...seoForm];
                        next[index] = { ...next[index], description: e.target.value };
                        setSeoForm(next);
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#163024] text-white text-xs font-semibold"
              >
                Save SEO Metadata
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
