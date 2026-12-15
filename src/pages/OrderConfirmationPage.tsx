import React from 'react';
import { CheckCircle2, PackageCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function OrderConfirmationPage({ orderId }: { orderId: string }) {
  const { lastConfirmedOrder, navigate, settings } = useStore();

  const order = lastConfirmedOrder && lastConfirmedOrder.id === orderId ? lastConfirmedOrder : null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-white border border-[#DCE2D8] rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="w-10 h-10 text-[#163024] shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#4F6554]">Order Confirmation</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
              Thank You! Your Order is Confirmed.
            </h1>
            <p className="text-sm text-[#526258]">
              Order ID:{' '}
              <strong className="font-mono-num text-[#14231B]">{orderId}</strong>
            </p>
          </div>
        </div>

        {order ? (
          <>
            <div className="bg-[#EFF2EC] rounded-xl p-4 flex items-center gap-3 text-xs sm:text-sm text-[#163024]">
              <PackageCheck className="w-5 h-5 text-[#C87A19] shrink-0" aria-hidden="true" />
              <span>
                Order #{order.id} Confirmed — Preparing shipment to {order.customer.city},{' '}
                {order.customer.state} ({order.customer.pinCode}).
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="border border-[#DCE2D8] rounded-xl p-4 space-y-1">
                <p className="text-xs font-medium text-[#4F6554]">Delivery Address</p>
                <p className="font-semibold text-[#14231B]">{order.customer.fullName}</p>
                <p className="text-xs text-[#526258]">{order.customer.address}</p>
                <p className="text-xs text-[#526258]">
                  {order.customer.city}, {order.customer.state} – {order.customer.pinCode}
                </p>
                <p className="text-xs font-mono-num text-[#14231B]">
                  Mobile: {order.customer.mobile}
                </p>
              </div>
              <div className="border border-[#DCE2D8] rounded-xl p-4 space-y-1">
                <p className="text-xs font-medium text-[#4F6554]">Payment &amp; Status</p>
                <p className="text-sm font-semibold text-[#14231B]">
                  Method: {order.paymentMethod}
                </p>
                <p className="text-xs text-[#526258]">Payment Status: {order.paymentStatus}</p>
                <p className="text-xs text-[#526258]">Order Status: {order.orderStatus}</p>
              </div>
            </div>

            <div className="border-t border-[#DCE2D8] pt-4 space-y-2 text-sm">
              <h2 className="font-semibold text-[#14231B] mb-2">Items Ordered</h2>
              {order.items.map((item) => (
                <div key={item.productId} className="flex justify-between text-[#526258]">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-mono-num text-[#14231B]">₹{item.lineTotal}</span>
                </div>
              ))}
              {order.pricing.totalDiscount > 0 && (
                <div className="flex justify-between text-[#163024] font-medium">
                  <span>Discounts Applied</span>
                  <span className="font-mono-num">−₹{order.pricing.totalDiscount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#526258]">
                <span>Delivery</span>
                <span className="font-mono-num">
                  {order.pricing.deliveryCharge === 0 ? 'FREE' : `₹${order.pricing.deliveryCharge}`}
                </span>
              </div>
              <div className="pt-2 border-t border-[#DCE2D8] flex justify-between text-base font-bold text-[#14231B]">
                <span>Final Paid / Payable</span>
                <span className="font-mono-num">₹{order.pricing.finalPayable}</span>
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-[#526258]">
            You can track your order anytime using your Order ID and 10-digit mobile number.
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/track-order')}
            className="px-5 py-2.5 rounded-lg bg-[#163024] text-white text-sm font-semibold hover:bg-[#0F231A]"
          >
            Track Your Order
          </button>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-5 py-2.5 rounded-lg border border-[#DCE2D8] text-sm font-semibold text-[#14231B] hover:bg-[#FAF8F4]"
          >
            Continue Shopping
          </button>
        </div>

        <p className="text-xs text-[#526258]">
          Need help? Reach {settings.companyName} support at {settings.supportPhone} or{' '}
          {settings.supportEmail}.
        </p>
      </div>
    </div>
  );
}
