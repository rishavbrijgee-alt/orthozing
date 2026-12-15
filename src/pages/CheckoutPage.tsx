import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { validateIndianMobile, validatePinCode } from '../shared/pricing';
import type { OrderRecord, PaymentMethod } from '../shared/types';
import { ProductImage } from '../components/ProductImage';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export function CheckoutPage() {
  const {
    cartCalc,
    cartItems,
    settings,
    appliedCoupon,
    navigate,
    clearCart,
    setLastConfirmedOrder,
  } = useStore();

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Delhi');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (cartCalc.items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#14231B]">Your Cart is Empty</h1>
        <p className="text-sm text-[#526258]">
          Add OrthoZing products before proceeding to guest checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-3 rounded-lg bg-[#163024] text-white text-sm font-semibold"
        >
          Browse Products
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!validateIndianMobile(mobile)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (address.trim().length < 6) {
      setError('Please enter your complete delivery address.');
      return;
    }
    if (!validatePinCode(pinCode)) {
      setError('Please enter a valid 6-digit PIN code.');
      return;
    }
    if (city.trim().length < 2 || state.trim().length < 2) {
      setError('Please enter both city and state.');
      return;
    }

    setSubmitting(true);
    try {
      // Check if live Razorpay is configured for online payments
      if (paymentMethod !== 'COD' && settings.razorpayConfigured) {
        const rzpInit = await fetch('/api/payments/razorpay/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: cartItems,
            couponCode: appliedCoupon?.code,
          }),
        });
        const rzpData = (await rzpInit.json()) as {
          configured?: boolean;
          keyId?: string;
          razorpayOrderId?: string;
          amount?: number;
        };

        const w = window as unknown as {
          Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
        };

        if (rzpData.configured && w.Razorpay && rzpData.razorpayOrderId) {
          // Place order first, then open Razorpay modal & verify signature
          const orderRes = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              items: cartItems,
              couponCode: appliedCoupon?.code,
              paymentMethod,
              customer: {
                fullName: fullName.trim(),
                mobile: mobile.trim(),
                email: email.trim() || undefined,
                address: address.trim(),
                pinCode: pinCode.trim(),
                city: city.trim(),
                state: state.trim(),
              },
            }),
          });
          const orderPayload = (await orderRes.json()) as { order?: OrderRecord; error?: string };
          if (!orderRes.ok || !orderPayload.order) {
            setError(orderPayload.error || 'Could not create order.');
            setSubmitting(false);
            return;
          }

          const createdOrder = orderPayload.order;
          const rzp = new w.Razorpay({
            key: rzpData.keyId,
            amount: rzpData.amount,
            currency: 'INR',
            name: 'OrthoZing',
            description: `Order ${createdOrder.id}`,
            order_id: rzpData.razorpayOrderId,
            prefill: {
              name: fullName.trim(),
              contact: mobile.trim(),
              email: email.trim() || undefined,
            },
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              await fetch('/api/payments/razorpay/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  orderId: createdOrder.id,
                  ...response,
                }),
              });
              setLastConfirmedOrder(createdOrder);
              clearCart();
              navigate(`/order-confirmed/${createdOrder.id}`);
            },
          });
          rzp.open();
          setSubmitting(false);
          return;
        }
      }

      // Direct Guest Order Placement (UPI / Card / NetBanking / COD)
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems,
          couponCode: appliedCoupon?.code,
          paymentMethod,
          customer: {
            fullName: fullName.trim(),
            mobile: mobile.trim(),
            email: email.trim() || undefined,
            address: address.trim(),
            pinCode: pinCode.trim(),
            city: city.trim(),
            state: state.trim(),
          },
        }),
      });
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || 'Could not place order. Please review your details.');
        return;
      }

      setLastConfirmedOrder(data.order);
      clearCart();
      navigate(`/order-confirmed/${data.order.id}`);
    } catch {
      setError('Network error while submitting your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={() => navigate('/shop')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526258] hover:text-[#14231B] mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Continue Shopping</span>
      </button>

      <div className="mb-8 space-y-1">
        <h1 className="font-display text-3xl font-bold text-[#14231B]">Guest Checkout</h1>
        <p className="text-sm text-[#526258]">
          No account registration required. Automatic offers and shipping are applied transparently.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#DCE2D8] rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-[#14231B] font-sans">
              1. Delivery Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="chk-fullname" className="block text-xs font-medium text-[#14231B] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="chk-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#163024]"
                />
              </div>

              <div>
                <label htmlFor="chk-mobile" className="block text-xs font-medium text-[#14231B] mb-1.5">
                  10-Digit Mobile Number *
                </label>
                <input
                  id="chk-mobile"
                  type="tel"
                  required
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#163024]"
                />
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-xs font-medium text-[#14231B] mb-1.5">
                  Email Address (Optional)
                </label>
                <input
                  id="chk-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="For order receipt copy"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#163024]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-address" className="block text-xs font-medium text-[#14231B] mb-1.5">
                  Complete Delivery Address *
                </label>
                <textarea
                  id="chk-address"
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Flat No., Street, Landmark"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#163024]"
                />
              </div>

              <div>
                <label htmlFor="chk-pin" className="block text-xs font-medium text-[#14231B] mb-1.5">
                  PIN Code *
                </label>
                <input
                  id="chk-pin"
                  type="text"
                  required
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="110020"
                  className="w-full px-3.5 py-2.5 text-sm font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#163024]"
                />
              </div>

              <div>
                <label htmlFor="chk-city" className="block text-xs font-medium text-[#14231B] mb-1.5">
                  City *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. New Delhi"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#163024]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-state" className="block text-xs font-medium text-[#14231B] mb-1.5">
                  State *
                </label>
                <select
                  id="chk-state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#163024]"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#DCE2D8] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#14231B] font-sans">
                2. Payment Option
              </h2>
              <span className="inline-flex items-center gap-1 text-xs text-[#4F6554]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Encrypted Checkout</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Payment method">
              {(
                [
                  { id: 'UPI', label: 'UPI (GPay, PhonePe, Paytm)', sub: 'Instant payment' },
                  { id: 'CARD', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay' },
                  { id: 'NETBANKING', label: 'Net Banking', sub: 'All major Indian banks' },
                  ...(settings.codEnabled
                    ? [{ id: 'COD', label: 'Cash on Delivery', sub: 'Pay at your doorstep' }]
                    : []),
                ] as { id: PaymentMethod; label: string; sub: string }[]
              ).map((opt) => {
                const selected = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`text-left p-4 rounded-xl border transition-colors ${
                      selected
                        ? 'border-[#163024] bg-[#EFF2EC]'
                        : 'border-[#DCE2D8] bg-[#FAF8F4] hover:border-[#4F6554]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#14231B]">{opt.label}</p>
                    <p className="text-xs text-[#526258] mt-0.5">{opt.sub}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 px-6 rounded-xl bg-[#C87A19] hover:bg-[#AD650D] disabled:opacity-60 text-white text-base font-semibold transition-colors"
          >
            {submitting
              ? 'Processing Order...'
              : `Place Order · ₹${cartCalc.finalPayable}`}
          </button>
        </form>

        {/* Order Summary Column */}
        <aside className="lg:col-span-5 bg-white border border-[#DCE2D8] rounded-2xl p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-[#14231B] font-sans">Order Summary</h2>

          {cartCalc.offerAppliedMessage && (
            <div className="flex items-start gap-2 text-xs font-semibold text-[#163024] bg-[#EFF2EC] rounded-lg px-3.5 py-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#C87A19] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{cartCalc.offerAppliedMessage}</span>
            </div>
          )}

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {cartCalc.items.map(({ product, quantity, lineTotal }) => (
              <div key={product.id} className="flex items-center gap-3">
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  className="w-14 h-14 rounded-lg object-contain bg-white p-1 border border-[#DCE2D8] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#14231B] truncate">{product.name}</p>
                  <p className="text-xs text-[#526258]">
                    Qty {quantity} × ₹{product.price}
                  </p>
                </div>
                <span className="text-sm font-mono-num font-semibold text-[#14231B]">
                  ₹{lineTotal}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#DCE2D8] pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#526258]">
              <span>Merchandise Total</span>
              <span className="font-mono-num">₹{cartCalc.merchandiseSubtotal}</span>
            </div>
            {cartCalc.autoDiscountAmount > 0 && (
              <div className="flex justify-between text-[#163024] font-medium">
                <span>Buy {settings.autoOfferMinUnits}+ Auto Discount</span>
                <span className="font-mono-num">−₹{cartCalc.autoDiscountAmount}</span>
              </div>
            )}
            {cartCalc.couponDiscountAmount > 0 && (
              <div className="flex justify-between text-[#163024] font-medium">
                <span>Coupon ({cartCalc.couponCode})</span>
                <span className="font-mono-num">−₹{cartCalc.couponDiscountAmount}</span>
              </div>
            )}
            <div className="flex justify-between text-[#526258]">
              <span>Delivery Charges</span>
              <span className="font-mono-num">
                {cartCalc.deliveryCharge === 0 ? 'FREE' : `₹${cartCalc.deliveryCharge}`}
              </span>
            </div>
            <div className="pt-3 border-t border-[#DCE2D8] flex justify-between text-base font-bold text-[#14231B]">
              <span>Final Payable Amount</span>
              <span className="font-mono-num">₹{cartCalc.finalPayable}</span>
            </div>
          </div>

          <div className="bg-[#FAF8F4] border border-[#DCE2D8] rounded-xl p-3.5 space-y-1.5 text-xs text-[#526258]">
            <p className="flex items-center gap-2 text-[#14231B] font-medium">
              <Truck className="w-4 h-4 text-[#163024]" aria-hidden="true" />
              <span>{cartCalc.progressMessage}</span>
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#4F6554]" aria-hidden="true" />
              <span>Dispatched directly by {settings.companyName}</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
