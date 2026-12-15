import React, { useState } from 'react';
import { CheckCircle2, Search, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { OrderRecord, OrderStatus } from '../shared/types';

const STATUS_STEPS: OrderStatus[] = ['Confirmed', 'Packed', 'Shipped', 'Delivered'];

export function TrackOrderPage() {
  const { navigate, lastConfirmedOrder } = useStore();
  const [orderId, setOrderId] = useState(lastConfirmedOrder?.id ?? '');
  const [mobile, setMobile] = useState(lastConfirmedOrder?.customer.mobile ?? '');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);

    try {
      const params = new URLSearchParams({
        orderId: orderId.trim(),
        mobile: mobile.trim(),
      });
      const res = await fetch(`/api/orders/track?${params.toString()}`);
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || 'Order not found.');
        return;
      }
      setOrder(data.order);
    } catch {
      setError('Unable to fetch tracking details right now.');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIndex = order ? STATUS_STEPS.indexOf(order.orderStatus) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <nav aria-label="Breadcrumb" className="text-xs text-[#526258] flex items-center gap-2">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="hover:text-[#14231B]"
        >
          Home
        </a>
        <span aria-hidden="true">/</span>
        <span className="text-[#14231B] font-medium">Track Your Order</span>
      </nav>

      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14231B]">
          Track Your Order
        </h1>
        <p className="text-sm sm:text-base text-[#526258]">
          Enter your OrthoZing Order ID and the 10-digit mobile number used during checkout.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="bg-white border border-[#DCE2D8] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
      >
        <div className="sm:col-span-5">
          <label htmlFor="track-order-id" className="block text-xs font-medium text-[#14231B] mb-1.5">
            Order ID
          </label>
          <input
            id="track-order-id"
            type="text"
            required
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="OZ-2026XXXX-XXXX"
            className="w-full px-3.5 py-2.5 text-sm font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#163024]"
          />
        </div>

        <div className="sm:col-span-4">
          <label htmlFor="track-mobile" className="block text-xs font-medium text-[#14231B] mb-1.5">
            Mobile Number
          </label>
          <input
            id="track-mobile"
            type="tel"
            required
            maxLength={10}
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
            placeholder="10-digit mobile"
            className="w-full px-3.5 py-2.5 text-sm font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#163024]"
          />
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-5 rounded-lg bg-[#163024] hover:bg-[#0F231A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? 'Checking...' : 'Track Order'}</span>
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white border border-[#DCE2D8] rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DCE2D8]">
            <div>
              <p className="text-xs text-[#4F6554]">Order Reference</p>
              <h2 className="text-xl font-mono-num font-bold text-[#14231B]">{order.id}</h2>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#526258]">Current Status</p>
              <p className="text-sm font-semibold text-[#C87A19] inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4" aria-hidden="true" />
                <span>{order.orderStatus}</span>
              </p>
            </div>
          </div>

          {order.orderStatus !== 'Cancelled' ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STATUS_STEPS.map((step, idx) => {
                const completed = idx <= currentStepIndex;
                return (
                  <div
                    key={step}
                    className={`p-3.5 rounded-xl border ${
                      completed
                        ? 'bg-[#EFF2EC] border-[#163024] text-[#163024]'
                        : 'bg-[#FAF8F4] border-[#DCE2D8] text-[#526258]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <CheckCircle2
                        className={`w-4 h-4 ${completed ? 'text-[#163024]' : 'text-[#C9D3C4]'}`}
                        aria-hidden="true"
                      />
                      <span>{step}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
              This order has been cancelled. {order.trackingNote}
            </div>
          )}

          {order.trackingNote && (
            <p className="text-sm text-[#526258] bg-[#FAF8F4] border border-[#DCE2D8] rounded-xl px-4 py-3">
              Latest update: <strong className="text-[#14231B]">{order.trackingNote}</strong>
            </p>
          )}

          <div className="space-y-2 text-sm border-t border-[#DCE2D8] pt-4">
            {order.items.map((item) => (
              <div key={item.productId} className="flex justify-between text-[#526258]">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span className="font-mono-num text-[#14231B]">₹{item.lineTotal}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-[#DCE2D8] flex justify-between font-bold text-[#14231B]">
              <span>Total ({order.paymentMethod})</span>
              <span className="font-mono-num">₹{order.pricing.finalPayable}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
