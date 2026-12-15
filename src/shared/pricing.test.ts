import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCartPricing, validateIndianMobile, validatePinCode } from './pricing';
import { BODY_AREA_CONCERNS, DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from './catalog';

test('single Knee & Joint Care adds ₹40 delivery below ₹500', () => {
  const res = calculateCartPricing(
    [{ productId: 'knee-joint-care', quantity: 1 }],
    DEFAULT_PRODUCTS,
    DEFAULT_SETTINGS
  );
  assert.equal(res.merchandiseSubtotal, 315);
  assert.equal(res.autoDiscountAmount, 0);
  assert.equal(res.postDiscountMerchandiseTotal, 315);
  assert.equal(res.deliveryCharge, 40);
  assert.equal(res.finalPayable, 355);
  assert.equal(res.amountToFreeDelivery, 185);
  assert.equal(res.progressMessage, 'Add ₹185 more to unlock FREE DELIVERY.');
});

test('single Uri-Calm adds ₹40 delivery below ₹500', () => {
  const res = calculateCartPricing(
    [{ productId: 'uri-calm', quantity: 1 }],
    DEFAULT_PRODUCTS,
    DEFAULT_SETTINGS
  );
  assert.equal(res.merchandiseSubtotal, 285);
  assert.equal(res.autoDiscountAmount, 0);
  assert.equal(res.deliveryCharge, 40);
  assert.equal(res.finalPayable, 325);
});

test('2 Knee & Joint Care applies ₹100 auto-discount and unlocks free delivery', () => {
  const res = calculateCartPricing(
    [{ productId: 'knee-joint-care', quantity: 2 }],
    DEFAULT_PRODUCTS,
    DEFAULT_SETTINGS
  );
  assert.equal(res.merchandiseSubtotal, 630);
  assert.equal(res.autoDiscountApplied, true);
  assert.equal(res.autoDiscountAmount, 100);
  assert.equal(res.postDiscountMerchandiseTotal, 530);
  assert.equal(res.deliveryCharge, 0);
  assert.equal(res.finalPayable, 530);
  assert.equal(res.offerAppliedMessage, 'Congratulations! ₹100 discount applied automatically.');
});

test('1 Knee & Joint Care + 1 Carti-Shield applies ₹100 auto-discount and unlocks free delivery', () => {
  const res = calculateCartPricing(
    [
      { productId: 'knee-joint-care', quantity: 1 },
      { productId: 'carti-shield', quantity: 1 },
    ],
    DEFAULT_PRODUCTS,
    DEFAULT_SETTINGS
  );
  assert.equal(res.merchandiseSubtotal, 630);
  assert.equal(res.autoDiscountAmount, 100);
  assert.equal(res.postDiscountMerchandiseTotal, 530);
  assert.equal(res.deliveryCharge, 0);
  assert.equal(res.finalPayable, 530);
});

test('1 Knee & Joint Care + 1 Flexi-Rub checks free delivery AFTER discount (₹414 < ₹500 -> ₹40 delivery)', () => {
  const res = calculateCartPricing(
    [
      { productId: 'knee-joint-care', quantity: 1 },
      { productId: 'flexi-rub', quantity: 1 },
    ],
    DEFAULT_PRODUCTS,
    DEFAULT_SETTINGS
  );
  assert.equal(res.merchandiseSubtotal, 514);
  assert.equal(res.autoDiscountAmount, 100);
  assert.equal(res.postDiscountMerchandiseTotal, 414);
  assert.equal(res.deliveryCharge, 40);
  assert.equal(res.finalPayable, 454);
  assert.equal(res.amountToFreeDelivery, 86);
});

test('2 Flexi-Rub applies ₹100 discount once (₹298 + ₹40 delivery = ₹338)', () => {
  const res = calculateCartPricing(
    [{ productId: 'flexi-rub', quantity: 2 }],
    DEFAULT_PRODUCTS,
    DEFAULT_SETTINGS
  );
  assert.equal(res.merchandiseSubtotal, 398);
  assert.equal(res.autoDiscountAmount, 100);
  assert.equal(res.postDiscountMerchandiseTotal, 298);
  assert.equal(res.deliveryCharge, 40);
  assert.equal(res.finalPayable, 338);
});

test('4 units does NOT stack ₹100 discount repeatedly unless configured', () => {
  const res = calculateCartPricing(
    [{ productId: 'flexi-rub', quantity: 4 }],
    DEFAULT_PRODUCTS,
    DEFAULT_SETTINGS
  );
  assert.equal(res.merchandiseSubtotal, 796);
  assert.equal(res.autoDiscountAmount, 100);
  assert.equal(res.postDiscountMerchandiseTotal, 696);
  assert.equal(res.deliveryCharge, 0);
  assert.equal(res.finalPayable, 696);
});

test('Indian mobile and PIN code validation', () => {
  assert.equal(validateIndianMobile('9876543210'), true);
  assert.equal(validateIndianMobile('1234567890'), false);
  assert.equal(validateIndianMobile('98765'), false);
  assert.equal(validatePinCode('110001'), true);
  assert.equal(validatePinCode('012345'), false);
});

test('Orthopedic problem coverage includes all 9 scenarios for Flexi-Rub and Knee & Joint Care', () => {
  const knee = DEFAULT_PRODUCTS.find((p) => p.slug === 'knee-joint-care');
  const flexi = DEFAULT_PRODUCTS.find((p) => p.slug === 'flexi-rub');
  assert.equal(knee?.price, 315);
  assert.equal(flexi?.price, 199);
  assert.equal(knee?.problemScenarios.length, 9);
  assert.equal(flexi?.problemScenarios.length, 9);
  assert.ok(BODY_AREA_CONCERNS.length >= 6);
});
