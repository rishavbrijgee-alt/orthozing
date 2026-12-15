import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

export function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    cartCalc,
    settings,
    updateQuantity,
    removeFromCart,
    navigate,
    appliedCoupon,
    applyCouponCode,
    clearCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  if (!cartOpen) return null;

  const progressRatio = Math.min(
    100,
    Math.round(
      (cartCalc.postDiscountMerchandiseTotal / Math.max(1, settings.freeDeliveryThreshold)) * 100
    )
  );

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMessage(null);
    setCouponError(null);
    const res = await applyCouponCode(couponInput);
    if (res.ok) {
      setCouponMessage('Coupon applied to your order.');
      setCouponInput('');
    } else {
      setCouponError(res.error || 'Could not apply coupon.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F231A]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <button
        type="button"
        className="flex-1 cursor-default"
        aria-label="Close shopping cart"
        onClick={() => setCartOpen(false)}
      />

      <div className="w-full max-w-md bg-[#FAF8F4] h-full flex flex-col border-l border-[#DCE2D8] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#DCE2D8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#163024]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#14231B] font-sans">
              Your Cart ({cartCalc.totalUnits})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart drawer"
            className="p-2 rounded-lg text-[#526258] hover:text-[#14231B] hover:bg-[#EFF2EC] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Automatic Offer & Delivery Progress Banner */}
        <div className="px-6 py-3.5 bg-[#EFF2EC] border-b border-[#DCE2D8] space-y-2.5">
          {cartCalc.offerAppliedMessage && (
            <div className="flex items-start gap-2 text-xs font-semibold text-[#163024] bg-white border border-[#163024]/20 rounded-lg px-3 py-2">
              <CheckCircle2 className="w-4 h-4 text-[#C87A19] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{cartCalc.offerAppliedMessage}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#14231B]">
              <Truck className="w-4 h-4 text-[#163024] shrink-0" aria-hidden="true" />
              <span>{cartCalc.progressMessage}</span>
            </div>
            <div className="w-full h-1.5 bg-[#DCE2D8] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#163024] transition-all duration-100"
                style={{ width: `${cartCalc.freeDeliveryUnlocked ? 100 : progressRatio}%` }}
              />
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cartCalc.items.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <p className="text-sm text-[#526258]">
                Your OrthoZing cart is empty. Add any 2 products to automatically save ₹
                {settings.autoOfferDiscount}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#163024] text-white text-sm font-medium hover:bg-[#0F231A] transition-colors"
              >
                Explore Products
              </button>
            </div>
          ) : (
            cartCalc.items.map(({ product, quantity, lineTotal }) => (
              <div
                key={product.id}
                className="bg-white border border-[#DCE2D8] rounded-xl p-3.5 flex gap-3.5 items-start"
              >
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  className="w-20 h-20 rounded-lg object-contain bg-white p-1 shrink-0 border border-[#DCE2D8]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        navigate(`/products/${product.slug}`);
                      }}
                      className="text-left text-sm font-semibold text-[#14231B] hover:text-[#C87A19] transition-colors"
                    >
                      {product.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.name} from cart`}
                      className="p-1 text-[#526258] hover:text-red-700 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-xs text-[#526258] mt-0.5">
                    {product.packInfo} · ₹{product.price} each
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#DCE2D8] rounded-lg bg-[#FAF8F4]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="w-8 h-8 flex items-center justify-center text-[#14231B] hover:bg-[#EFF2EC] rounded-l-lg"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span
                        className="w-8 text-center text-xs font-mono-num font-semibold"
                        aria-label={`Quantity of ${product.name}`}
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="w-8 h-8 flex items-center justify-center text-[#14231B] hover:bg-[#EFF2EC] rounded-r-lg"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="text-sm font-mono-num font-semibold text-[#14231B]">
                      ₹{lineTotal}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout Action */}
        {cartCalc.items.length > 0 && (
          <div className="bg-white border-t border-[#DCE2D8] px-6 py-4 space-y-4">
            {/* Optional Coupon Input */}
            {!appliedCoupon ? (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <label htmlFor="cart-coupon-input" className="sr-only">
                  Optional coupon code
                </label>
                <input
                  id="cart-coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Optional promo code"
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#DCE2D8] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#163024]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#163024] text-[#163024] hover:bg-[#EFF2EC] transition-colors whitespace-nowrap"
                >
                  Apply
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-between text-xs bg-[#EFF2EC] px-3 py-2 rounded-lg">
                <span className="font-medium text-[#163024]">
                  Promo {appliedCoupon.code} applied
                </span>
                <button
                  type="button"
                  onClick={clearCoupon}
                  className="text-[#526258] underline hover:text-[#14231B]"
                >
                  Remove
                </button>
              </div>
            )}

            {couponError && <p className="text-xs text-red-700">{couponError}</p>}
            {couponMessage && <p className="text-xs text-[#163024]">{couponMessage}</p>}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#526258]">
                <span>Merchandise Total</span>
                <span className="font-mono-num">₹{cartCalc.merchandiseSubtotal}</span>
              </div>
              {cartCalc.autoDiscountAmount > 0 && (
                <div className="flex justify-between text-[#163024] font-medium">
                  <span>Buy {settings.autoOfferMinUnits}+ Automatic Discount</span>
                  <span className="font-mono-num">−₹{cartCalc.autoDiscountAmount}</span>
                </div>
              )}
              {cartCalc.couponDiscountAmount > 0 && (
                <div className="flex justify-between text-[#163024] font-medium">
                  <span>Promo ({cartCalc.couponCode})</span>
                  <span className="font-mono-num">−₹{cartCalc.couponDiscountAmount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#526258]">
                <span>Delivery Charge</span>
                <span className="font-mono-num">
                  {cartCalc.deliveryCharge === 0 ? 'FREE' : `₹${cartCalc.deliveryCharge}`}
                </span>
              </div>
              <div className="pt-2 border-t border-[#DCE2D8] flex justify-between text-base font-semibold text-[#14231B]">
                <span>Final Payable</span>
                <span className="font-mono-num">₹{cartCalc.finalPayable}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate('/checkout');
              }}
              className="w-full py-3 px-5 rounded-lg bg-[#C87A19] hover:bg-[#AD650D] text-white font-semibold text-sm transition-colors"
            >
              Proceed to Checkout · ₹{cartCalc.finalPayable}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
