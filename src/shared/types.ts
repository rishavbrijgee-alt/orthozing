export type AnatomyType = 'knee' | 'cartilage' | 'urate' | 'muscle';

export interface IngredientItem {
  name: string;
  botanicalName?: string;
  quantity: string;
  bioactive?: string;
  description: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  oneLineDescription: string;
  category: string;
  concernLabel: string;
  concernHeadline: string;
  price: number;
  packInfo: string;
  format: 'Tablets' | 'Capsules' | 'Massage Oil';
  image: string;
  stock: number;
  eligibleForAutoOffer: boolean;
  isActive: boolean;
  problemHeadline: string;
  problemIntro: string;
  problemScenarios: { title: string; detail: string }[];
  anatomyType: AnatomyType;
  anatomyCaption: string;
  productIntroHeadline: string;
  productIntroBody: string;
  productIntroHighlights: string[];
  ingredientsHeading: string;
  ingredientsSubheading: string;
  ingredients: IngredientItem[];
  dosageHeading: string;
  dosage: string;
  storage: string;
  precautions: string[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
}

export interface StoreSettings {
  autoOfferEnabled: boolean;
  autoOfferMinUnits: number;
  autoOfferDiscount: number;
  autoOfferStackable: boolean;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  codEnabled: boolean;
  razorpayConfigured?: boolean;
  razorpayKeyId?: string;
  supportPhone: string;
  supportWhatsApp: string;
  supportEmail: string;
  companyName: string;
  companyAddress: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'flat' | 'percent';
  discountValue: number;
  minOrderValue: number;
  active: boolean;
  description: string;
}

export interface CartItemInput {
  productId: string;
  quantity: number;
}

export interface PricedCartItem {
  product: Product;
  quantity: number;
  lineTotal: number;
}

export interface CartCalculation {
  items: PricedCartItem[];
  totalUnits: number;
  eligibleUnits: number;
  merchandiseSubtotal: number;
  autoDiscountApplied: boolean;
  autoDiscountAmount: number;
  couponCode: string | null;
  couponDiscountAmount: number;
  totalDiscount: number;
  postDiscountMerchandiseTotal: number;
  deliveryCharge: number;
  freeDeliveryUnlocked: boolean;
  amountToFreeDelivery: number;
  finalPayable: number;
  progressMessage: string;
  offerAppliedMessage: string | null;
}

export type PaymentMethod = 'UPI' | 'CARD' | 'NETBANKING' | 'COD';
export type PaymentStatus = 'Pending' | 'Paid' | 'COD Pending' | 'Failed';
export type OrderStatus = 'Confirmed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface CustomerDetails {
  fullName: string;
  mobile: string;
  email?: string;
  address: string;
  pinCode: string;
  city: string;
  state: string;
}

export interface OrderItemSnapshot {
  productId: string;
  slug: string;
  name: string;
  packInfo: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  image: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  customer: CustomerDetails;
  items: OrderItemSnapshot[];
  pricing: {
    merchandiseSubtotal: number;
    autoDiscountAmount: number;
    couponCode: string | null;
    couponDiscountAmount: number;
    totalDiscount: number;
    postDiscountMerchandiseTotal: number;
    deliveryCharge: number;
    finalPayable: number;
  };
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  orderStatus: OrderStatus;
  trackingNote?: string;
  statusHistory: { status: OrderStatus; timestamp: string; note?: string }[];
}

export interface PageSeoConfig {
  path: string;
  label: string;
  title: string;
  description: string;
  keywords: string[];
}

export interface ContactSubmission {
  id: string;
  createdAt: string;
  name: string;
  mobile: string;
  email?: string;
  subject: string;
  message: string;
}
