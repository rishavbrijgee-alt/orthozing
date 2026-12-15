import React, { useState } from 'react';
import { ArrowRight, Check, ChevronDown, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_IMAGES, HOME_FAQS } from '../shared/catalog';
import { ProductImage } from '../components/ProductImage';
import { OrthopedicCoverageSections } from '../components/OrthopedicCoverageSections';

export function HomePage() {
  const { products, settings, navigate, addToCart } = useStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div>
      {/* SECTION 1: HERO */}
      <section className="bg-[#FAF8F4] border-b border-[#DCE2D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#4F6554]">
              OrthoZing · Ayurvedic Joint &amp; Muscle Care
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#14231B] leading-[1.08]">
              MOVE BETTER. LIVE BETTER.
            </h1>
            <p className="text-base sm:text-lg text-[#526258] leading-relaxed max-w-[44ch]">
              Discover Ayurvedic formulations for joint health, cartilage care and everyday muscle
              comfort.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#our-products"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('our-products')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#C87A19] hover:bg-[#AD650D] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#163024] text-[#163024] hover:bg-[#EFF2EC] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Explore Products
              </button>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#526258]">
              <span>Full ingredient transparency</span>
              <span aria-hidden="true">·</span>
              <span>Buy any 2 &amp; save ₹{settings.autoOfferDiscount}</span>
              <span aria-hidden="true">·</span>
              <span>Marketed by {settings.companyName}</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="h-full rounded-2xl border border-[#DCE2D8] bg-white p-4 sm:p-5 grid grid-cols-2 gap-3 sm:gap-4">
              {products.slice(0, 4).map((product) => (
                <a
                  key={product.id}
                  href={`/products/${product.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/products/${product.slug}`);
                  }}
                  className="group rounded-xl border border-[#EFF2EC] bg-white p-2.5 flex flex-col items-center justify-between hover:border-[#163024] transition-colors"
                >
                  <div className="w-full h-24 sm:h-32 overflow-hidden flex items-center justify-center">
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      priority
                      className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  </div>
                  <span className="mt-1.5 text-xs font-semibold text-[#14231B] text-center">
                    {product.shortName}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: SHOP BY YOUR CONCERN */}
      <section id="concerns" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#4F6554] mb-1.5">Shop by Your Concern</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
              WHAT&apos;S BOTHERING YOU?
            </h2>
          </div>
          <p className="text-sm text-[#526258] max-w-[44ch]">
            Select your primary concern across knees, back, neck, shoulders, muscles, or uric acid
            balance to inspect each formulation&apos;s exact botanical composition.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.slice(0, 4).map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => navigate(`/products/${product.slug}`)}
              className="group text-left bg-white border border-[#DCE2D8] rounded-xl p-5 flex flex-col justify-between hover:border-[#163024] hover:-translate-y-0.5 transition-all"
            >
              <div>
                <div className="h-36 sm:h-40 rounded-lg overflow-hidden bg-white border border-[#EFF2EC] p-2 mb-4 flex items-center justify-center">
                  <ProductImage
                    src={product.image}
                    alt={`${product.concernLabel} – ${product.name}`}
                    className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </div>
                <p className="text-xs text-[#4F6554] mb-1">{product.shortName}</p>
                <h3 className="text-base font-semibold text-[#14231B] leading-snug">
                  {product.concernLabel}
                </h3>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C87A19] group-hover:text-[#AD650D]">
                <span>Understand &amp; Explore</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      <OrthopedicCoverageSections />

      {/* SECTION 3: OUR FOUR PRODUCTS */}
      <section id="our-products" className="bg-[#EFF2EC] border-y border-[#DCE2D8] py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-[#4F6554] mb-1.5">Targeted Formulations</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
                OUR FOUR PRODUCTS
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="text-sm font-semibold text-[#163024] hover:text-[#C87A19] inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <span>View Full Catalogue</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <article
                key={product.id}
                className="bg-white border border-[#DCE2D8] rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <a
                    href={`/products/${product.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/products/${product.slug}`);
                    }}
                    className="flex items-center justify-center h-36 sm:h-44 bg-white p-3 overflow-hidden border-b border-[#EFF2EC]"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain hover:scale-[1.02] transition-transform duration-200"
                    />
                  </a>
                  <div className="p-5 space-y-2">
                    <div className="text-xs text-[#526258] flex items-center gap-1.5">
                      <span>{product.format}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.packInfo}</span>
                    </div>
                    <h3 className="text-base font-semibold text-[#14231B]">
                      <a
                        href={`/products/${product.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/products/${product.slug}`);
                        }}
                        className="hover:text-[#C87A19] transition-colors"
                      >
                        {product.name}
                      </a>
                    </h3>
                    <p className="text-sm text-[#526258] leading-relaxed">
                      {product.oneLineDescription}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-mono-num font-semibold text-[#14231B]">
                      ₹{product.price}
                    </span>
                    <span className="text-xs text-[#4F6554]">
                      {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/products/${product.slug}`)}
                      className="py-2.5 px-3 rounded-lg border border-[#DCE2D8] text-xs font-semibold text-[#14231B] hover:border-[#163024] hover:bg-[#FAF8F4] transition-colors whitespace-nowrap"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => addToCart(product.id, 1, true)}
                      className="py-2.5 px-3 rounded-lg bg-[#163024] hover:bg-[#0F231A] disabled:opacity-50 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: WHY ORTHOZING? */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#4F6554] mb-1.5">Our Standards</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
            WHY ORTHOZING?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-px bg-[#DCE2D8] border border-[#DCE2D8] rounded-xl overflow-hidden">
          {[
            {
              title: 'Ayurvedic-Inspired Formulations',
              body: 'Crafted around classical botanicals such as Hadjod, Sallaki, Rasna, Punarnava, and Tila oil.',
            },
            {
              title: 'Clearly Disclosed Ingredients',
              body: 'Every mg per tablet/capsule and w/v oil percentage is published openly—no hidden proprietary blends.',
            },
            {
              title: 'Transparent Product Information',
              body: 'Plain-spoken explanations of dosage, storage, precautions, and what each botanical supports.',
            },
            {
              title: 'Convenient Online Ordering',
              body: 'Fast guest checkout with automatic ₹100 savings on 2+ units via UPI, cards, net banking, or COD.',
            },
            {
              title: 'Responsive Customer Support',
              body: 'Direct phone, email, and WhatsApp assistance from Brijgee Healthcare & Consumer Products.',
            },
          ].map((item, idx) => (
            <div key={item.title} className="bg-white p-6 space-y-2.5">
              <p className="text-xs font-mono-num text-[#C87A19] font-semibold">0{idx + 1}</p>
              <h3 className="text-sm font-semibold text-[#14231B] leading-snug">{item.title}</h3>
              <p className="text-xs text-[#526258] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: SMART OFFERS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 sm:pb-16">
        <div className="bg-[#163024] text-[#FAF8F4] rounded-2xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-medium tracking-wide text-[#E7B570]">
              Automatic Cart Savings · No Coupon Required
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              BUY ANY {settings.autoOfferMinUnits} PRODUCTS &amp; SAVE ₹{settings.autoOfferDiscount}
            </h2>
            <p className="text-sm sm:text-base text-[#D3DDD6]">
              FREE DELIVERY ON ORDERS ABOVE ₹{settings.freeDeliveryThreshold} (calculated on your
              merchandise total after discount). Mix and match any tablets, capsules, or massage
              oil.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 lg:justify-end">
            <div className="flex items-center gap-2.5 bg-[#1D3C2D] border border-[#2C4F3E] rounded-xl px-4 py-3 text-xs text-[#FAF8F4]">
              <Truck className="w-4 h-4 text-[#E7B570] shrink-0" aria-hidden="true" />
              <span>Flat ₹{settings.deliveryFee} shipping under ₹{settings.freeDeliveryThreshold}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3 rounded-lg bg-[#C87A19] hover:bg-[#AD650D] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Build Your 2-Pack
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 6: BRAND STORY */}
      <section className="bg-white border-y border-[#DCE2D8] py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 w-full max-w-[320px] sm:max-w-[440px] lg:max-w-full mx-auto aspect-[16/10] lg:aspect-auto lg:min-h-[280px] rounded-2xl overflow-hidden border border-[#DCE2D8] bg-[#FAF8F4]">
            <ProductImage
              src={BRAND_IMAGES.lifestyleCouple}
              alt="Active Indian couple walking comfortably outdoors on sunlit garden steps"
              className="w-full h-full object-contain lg:object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium text-[#4F6554]">Brand Story</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
              Traditional Ayurvedic Roots in Practical Everyday Formats
            </h2>
            <p className="text-sm sm:text-base text-[#526258] leading-relaxed">
              OrthoZing is a dedicated joint and muscle-care line marketed by{' '}
              <strong className="text-[#14231B] font-semibold">{settings.companyName}</strong>.
              Traditional decoctions and multi-step herbal preparations can be difficult to prepare
              consistently every morning and evening.
            </p>
            <p className="text-sm sm:text-base text-[#526258] leading-relaxed">
              We formulate familiar Ayurvedic botanicals—such as Sallaki, Hadjod, Rasna, Punarnava,
              Curcumin, and sesame-based herbal oils—into clearly labelled tablets, capsules, and
              fast-absorbing massage oil so daily mobility support stays effortless and transparent.
            </p>
            <ul className="space-y-2 text-sm text-[#14231B]">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#163024] shrink-0" aria-hidden="true" />
                <span>Every active herb and exact dosage disclosed openly</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#163024] shrink-0" aria-hidden="true" />
                <span>No exaggerated medical promises—clear usage &amp; safety guidance</span>
              </li>
            </ul>
            <div>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#163024] hover:text-[#C87A19]"
              >
                <span>Read About OrthoZing</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: FAQs */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="text-center mb-10 space-y-2">
          <p className="text-xs font-medium text-[#4F6554]">Common Questions</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
            FREQUENTLY ASKED QUESTIONS
          </h2>
        </div>

        <div className="space-y-3">
          {HOME_FAQS.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={faq.question}
                className="bg-white border border-[#DCE2D8] rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FAF8F4] transition-colors"
                >
                  <div>
                    <span className="text-xs text-[#4F6554] block mb-0.5">{faq.category}</span>
                    <span className="text-sm sm:text-base font-semibold text-[#14231B]">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-[#526258] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 text-sm text-[#526258] leading-relaxed border-t border-[#EFF2EC]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => navigate('/faqs')}
            className="text-sm font-semibold text-[#163024] hover:text-[#C87A19]"
          >
            View All FAQs →
          </button>
        </div>
      </section>
    </div>
  );
}
