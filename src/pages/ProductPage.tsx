import React, { useState } from 'react';
import { Check, Minus, Plus, ShieldAlert, ShoppingBag, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AnatomyIllustration } from '../components/AnatomyIllustration';
import { ProductImage } from '../components/ProductImage';
import { BRAND_IMAGES } from '../shared/catalog';

export function ProductPage({ slug }: { slug: string }) {
  const { products, settings, navigate, addToCart } = useStore();
  const [qty, setQty] = useState(1);

  const product = products.find((p) => p.slug === slug);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#14231B]">Product Not Found</h1>
        <p className="text-sm text-[#526258]">
          The formulation you are looking for could not be found.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-5 py-2.5 rounded-lg bg-[#163024] text-white text-sm font-medium"
        >
          Browse All Products
        </button>
      </div>
    );
  }

  const handleBuyNow = () => {
    addToCart(product.id, qty, false);
    navigate('/checkout');
  };

  return (
    <div className="pb-20 md:pb-0">
      {/* Breadcrumb Navigation */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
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
          <a
            href="/shop"
            onClick={(e) => {
              e.preventDefault();
              navigate('/shop');
            }}
            className="hover:text-[#14231B]"
          >
            Shop
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-[#14231B] font-medium">{product.name}</span>
        </nav>
      </div>

      {/* SECTION A – UNDERSTAND THE PROBLEM (NO Price or Purchase Button at top) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 border-b border-[#DCE2D8]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#4F6554]">
              Step 1 · Understand the Concern
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#14231B] leading-[1.1]">
              {product.problemHeadline}
            </h1>
            <p className="text-base text-[#526258] leading-relaxed max-w-[58ch]">
              {product.problemIntro}
            </p>

            <div className="space-y-3 pt-2">
              <h2 className="text-sm font-semibold text-[#14231B] font-sans">
                Common Everyday Scenarios
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.problemScenarios.map((scenario) => (
                  <div
                    key={scenario.title}
                    className="bg-white border border-[#DCE2D8] rounded-xl p-4 space-y-1"
                  >
                    <h3 className="text-sm font-semibold text-[#14231B]">{scenario.title}</h3>
                    <p className="text-xs text-[#526258] leading-relaxed">{scenario.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <AnatomyIllustration type={product.anatomyType} caption={product.anatomyCaption} />
            {product.slug === 'carti-shield' && (
              <figure className="bg-white border border-[#DCE2D8] rounded-xl p-4 sm:p-5 space-y-3">
                <div className="w-full max-w-[235px] sm:max-w-[300px] lg:max-w-[330px] mx-auto aspect-square rounded-lg overflow-hidden bg-[#FAF8F4] border border-[#EFF2EC]">
                  <ProductImage
                    src={BRAND_IMAGES.cartilageSymptoms}
                    alt="5 Symptoms of Cartilage Damage in the Knee: persistent pain, swelling and stiffness, pain while walking, reduced movement, and clicking or grinding"
                    className="w-full h-full object-contain"
                  />
                </div>
                <figcaption className="text-xs text-[#526258] leading-relaxed">
                  Five common signs of knee cartilage wear: lingering soreness, stiffness, walking
                  discomfort, limited flexion, and clicking or grinding.
                </figcaption>
              </figure>
            )}
            {(product.slug === 'knee-joint-care' || product.slug === 'flexi-rub') && (
              <div className="w-full max-w-[300px] sm:max-w-[380px] lg:max-w-full mx-auto rounded-xl overflow-hidden border border-[#DCE2D8] bg-[#FAF8F4] aspect-[16/10]">
                <ProductImage
                  src={BRAND_IMAGES.lifestyleCouple}
                  alt="Comfortable everyday movement and outdoor stair mobility"
                  className="w-full h-full object-contain sm:object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION B – INTRODUCE THE PRODUCT */}
      <section className="bg-[#EFF2EC] border-b border-[#DCE2D8] py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="w-full max-w-[230px] sm:max-w-[280px] lg:max-w-full mx-auto h-44 sm:h-56 lg:h-64 rounded-2xl overflow-hidden border border-[#DCE2D8] bg-white p-3 sm:p-4 flex items-center justify-center">
              <ProductImage
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-medium tracking-wide text-[#4F6554]">
              Step 2 · Meet the Formulation
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
              {product.productIntroHeadline}
            </h2>
            <p className="text-sm font-medium text-[#C87A19]">{product.tagline}</p>
            <p className="text-base text-[#526258] leading-relaxed">{product.productIntroBody}</p>
            <ul className="space-y-2.5 pt-1">
              {product.productIntroHighlights.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-[#14231B]">
                  <Check className="w-4 h-4 text-[#163024] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION C – INGREDIENTS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 border-b border-[#DCE2D8]">
        <div className="max-w-2xl mb-8 space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#4F6554]">
            Step 3 · Ingredient Transparency
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
            {product.ingredientsHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#526258]">{product.ingredientsSubheading}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {product.ingredients.map((ing) => (
            <div
              key={ing.name}
              className="bg-white border border-[#DCE2D8] rounded-xl p-5 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-base font-semibold text-[#14231B]">{ing.name}</h3>
                  <span className="text-xs font-mono-num font-semibold text-[#163024] shrink-0">
                    {ing.quantity}
                  </span>
                </div>
                {ing.botanicalName && (
                  <p className="text-xs italic text-[#4F6554]">{ing.botanicalName}</p>
                )}
                {ing.bioactive && (
                  <p className="text-xs font-medium text-[#C87A19]">
                    Bioactives: {ing.bioactive}
                  </p>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[#526258] leading-relaxed">{ing.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION D – PRODUCT INFORMATION */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14 border-b border-[#DCE2D8]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            {product.slug === 'carti-shield' ? (
              <figure className="rounded-2xl overflow-hidden border border-[#DCE2D8] bg-white p-3 sm:p-4 space-y-2.5">
                <div className="w-full max-w-[235px] sm:max-w-[300px] lg:max-w-[330px] mx-auto aspect-square rounded-xl overflow-hidden bg-white">
                  <ProductImage
                    src={BRAND_IMAGES.cartiShieldWhyChoose}
                    alt="Why Choose OrthoZing Carti-Shield: No Preservatives, No Agents or Fillers, No Sugar, No Additives, No Added Color, No Added Flavor"
                    className="w-full h-full object-contain"
                  />
                </div>
                <figcaption className="px-2 pb-1 text-xs text-[#526258] leading-relaxed">
                  Clean formulation standards: no added sugar, artificial colours, flavours, or
                  unnecessary preservatives.
                </figcaption>
              </figure>
            ) : (
              <div className="w-full max-w-[230px] sm:max-w-[280px] lg:max-w-full mx-auto h-44 sm:h-56 lg:h-64 rounded-2xl overflow-hidden border border-[#DCE2D8] bg-white p-3 sm:p-4 flex items-center justify-center">
                <ProductImage
                  src={product.image}
                  alt={`${product.name} pack and bottle`}
                  className="w-full h-full object-contain"
                />
              </div>
            )}
          </div>
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#4F6554] mb-1">
                Step 4 · Usage &amp; Safety
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
                {product.dosageHeading}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-[#DCE2D8] rounded-xl p-4 space-y-1">
                <p className="text-xs font-medium text-[#4F6554]">Pack Information</p>
                <p className="text-sm font-semibold text-[#14231B]">{product.packInfo}</p>
                <p className="text-xs text-[#526258]">Format: {product.format}</p>
              </div>
              <div className="bg-white border border-[#DCE2D8] rounded-xl p-4 space-y-1">
                <p className="text-xs font-medium text-[#4F6554]">Storage</p>
                <p className="text-sm text-[#14231B]">{product.storage}</p>
              </div>
            </div>

            <div className="bg-white border border-[#DCE2D8] rounded-xl p-5 space-y-2">
              <h3 className="text-sm font-semibold text-[#14231B]">
                {product.format === 'Massage Oil' ? 'How to Use' : 'Suggested Use / Dosage'}
              </h3>
              <p className="text-sm text-[#526258] leading-relaxed">{product.dosage}</p>
            </div>

            <div className="bg-[#EFF2EC] border border-[#DCE2D8] rounded-xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#14231B]">
                <ShieldAlert className="w-4 h-4 text-[#C87A19]" aria-hidden="true" />
                <span>Precautions</span>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#526258]">
                {product.precautions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION E – PURCHASE */}
      <section
        id="purchase"
        className={`${
          product.slug === 'carti-shield' ? 'max-w-6xl' : 'max-w-4xl'
        } mx-auto px-4 sm:px-6 py-12 sm:py-16`}
      >
        <div
          className={
            product.slug === 'carti-shield'
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-center'
              : ''
          }
        >
          {product.slug === 'carti-shield' && (
            <figure className="lg:col-span-5 bg-white border border-[#DCE2D8] rounded-2xl p-3 sm:p-4 space-y-2.5">
              <div className="w-full max-w-[235px] sm:max-w-[300px] lg:max-w-[330px] mx-auto aspect-square rounded-xl overflow-hidden bg-[#FAF8F4]">
                <ProductImage
                  src={BRAND_IMAGES.cartiShieldTrusted}
                  alt="Trusted by thousands — Feel the difference with OrthoZing Carti-Shield customer feedback"
                  className="w-full h-full object-contain"
                />
              </div>
              <figcaption className="px-2 pb-1 text-xs text-[#526258] leading-relaxed">
                Everyday mobility experiences shared by Carti-Shield users.
              </figcaption>
            </figure>
          )}

          <div
            className={`${
              product.slug === 'carti-shield' ? 'lg:col-span-7' : ''
            } bg-white border border-[#DCE2D8] rounded-2xl p-6 sm:p-8 space-y-6`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#DCE2D8]">
              <div>
                <p className="text-xs font-medium text-[#4F6554] mb-1">Step 5 · Order Direct</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
                  {product.name}
                </h2>
                <p className="text-xs text-[#526258] mt-1">
                  {product.packInfo} · Marketed by {settings.companyName}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-3xl font-mono-num font-bold text-[#14231B]">₹{product.price}</p>
                <p className="text-xs text-[#4F6554]">
                  {product.stock > 0 ? 'In Stock · Inclusive of taxes' : 'Currently Out of Stock'}
                </p>
              </div>
            </div>

            {settings.autoOfferEnabled && (
              <div className="bg-[#EFF2EC] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#163024] flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Buy Any {settings.autoOfferMinUnits} &amp; Save ₹{settings.autoOfferDiscount}</strong>{' '}
                  applied automatically in cart
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                  <Truck className="w-4 h-4 text-[#C87A19]" aria-hidden="true" />
                  Free delivery above ₹{settings.freeDeliveryThreshold}
                </span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="inline-flex items-center justify-between sm:justify-start border border-[#DCE2D8] rounded-lg bg-[#FAF8F4] px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-[#EFF2EC]"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-12 text-center font-mono-num font-semibold text-sm">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-[#EFF2EC]"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product.id, qty, true)}
                className="flex-1 py-3.5 px-6 rounded-lg bg-[#163024] hover:bg-[#0F231A] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>Add to Cart · ₹{product.price * qty}</span>
              </button>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="flex-1 py-3.5 px-6 rounded-lg bg-[#C87A19] hover:bg-[#AD650D] disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Sticky Bottom Buy Bar (<= 64px height, well under 15% mobile viewport cap) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#DCE2D8] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-[#526258] truncate">{product.shortName}</p>
          <p className="text-base font-mono-num font-bold text-[#14231B]">₹{product.price}</p>
        </div>
        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={() => addToCart(product.id, qty, true)}
          className="px-5 py-2.5 rounded-lg bg-[#C87A19] text-white text-xs font-semibold whitespace-nowrap shrink-0"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
