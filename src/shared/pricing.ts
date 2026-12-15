import type {
  CartCalculation,
  CartItemInput,
  Coupon,
  PricedCartItem,
  Product,
  StoreSettings,
} from './types';

export function calculateCartPricing(
  rawItems: CartItemInput[],
  products: Product[],
  settings: StoreSettings,
  coupon?: Coupon | null
): CartCalculation {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const aggregated = new Map<string, number>();

  for (const item of rawItems) {
    const qty = Math.floor(Number(item.quantity) || 0);
    if (qty <= 0) continue;
    const prod = productMap.get(item.productId);
    if (!prod || !prod.isActive) continue;
    aggregated.set(item.productId, (aggregated.get(item.productId) ?? 0) + qty);
  }

  const items: PricedCartItem[] = [];
  let totalUnits = 0;
  let eligibleUnits = 0;
  let merchandiseSubtotal = 0;

  for (const [productId, quantity] of aggregated.entries()) {
    const product = productMap.get(productId)!;
    const lineTotal = product.price * quantity;
    items.push({ product, quantity, lineTotal });
    totalUnits += quantity;
    if (product.eligibleForAutoOffer) {
      eligibleUnits += quantity;
    }
    merchandiseSubtotal += lineTotal;
  }

  let autoDiscountAmount = 0;
  let autoDiscountApplied = false;

  if (
    settings.autoOfferEnabled &&
    settings.autoOfferMinUnits > 0 &&
    eligibleUnits >= settings.autoOfferMinUnits
  ) {
    autoDiscountApplied = true;
    if (settings.autoOfferStackable) {
      const bundles = Math.floor(eligibleUnits / settings.autoOfferMinUnits);
      autoDiscountAmount = bundles * settings.autoOfferDiscount;
    } else {
      autoDiscountAmount = settings.autoOfferDiscount;
    }
  }

  autoDiscountAmount = Math.min(autoDiscountAmount, merchandiseSubtotal);
  const afterAutoDiscount = Math.max(0, merchandiseSubtotal - autoDiscountAmount);

  let couponDiscountAmount = 0;
  let appliedCouponCode: string | null = null;
  if (coupon && coupon.active && afterAutoDiscount >= coupon.minOrderValue && afterAutoDiscount > 0) {
    if (coupon.discountType === 'flat') {
      couponDiscountAmount = Math.min(coupon.discountValue, afterAutoDiscount);
    } else {
      couponDiscountAmount = Math.min(
        Math.round((afterAutoDiscount * coupon.discountValue) / 100),
        afterAutoDiscount
      );
    }
    if (couponDiscountAmount > 0) {
      appliedCouponCode = coupon.code;
    }
  }

  const totalDiscount = autoDiscountAmount + couponDiscountAmount;
  const postDiscountMerchandiseTotal = Math.max(0, merchandiseSubtotal - totalDiscount);

  const freeDeliveryUnlocked =
    items.length > 0 && postDiscountMerchandiseTotal >= settings.freeDeliveryThreshold;

  const deliveryCharge =
    items.length === 0 ? 0 : freeDeliveryUnlocked ? 0 : settings.deliveryFee;

  const amountToFreeDelivery =
    items.length === 0
      ? settings.freeDeliveryThreshold
      : Math.max(0, settings.freeDeliveryThreshold - postDiscountMerchandiseTotal);

  const finalPayable = postDiscountMerchandiseTotal + deliveryCharge;

  const progressMessage =
    items.length === 0
      ? `Free delivery on orders of ₹${settings.freeDeliveryThreshold} or above.`
      : freeDeliveryUnlocked
        ? 'FREE DELIVERY unlocked on your order!'
        : `Add ₹${amountToFreeDelivery} more to unlock FREE DELIVERY.`;

  const offerAppliedMessage = autoDiscountApplied
    ? `Congratulations! ₹${autoDiscountAmount} discount applied automatically.`
    : null;

  return {
    items,
    totalUnits,
    eligibleUnits,
    merchandiseSubtotal,
    autoDiscountApplied,
    autoDiscountAmount,
    couponCode: appliedCouponCode,
    couponDiscountAmount,
    totalDiscount,
    postDiscountMerchandiseTotal,
    deliveryCharge,
    freeDeliveryUnlocked,
    amountToFreeDelivery,
    finalPayable,
    progressMessage,
    offerAppliedMessage,
  };
}

export function validateIndianMobile(mobile: string): boolean {
  return /^[6-9]\d{9}$/.test(mobile.trim());
}

export function validatePinCode(pin: string): boolean {
  return /^[1-9]\d{5}$/.test(pin.trim());
}
