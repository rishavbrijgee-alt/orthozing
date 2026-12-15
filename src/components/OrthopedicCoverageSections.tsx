import React, { useState } from 'react';
import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BODY_AREA_CONCERNS, BRAND_IMAGES } from '../shared/catalog';
import { ProductImage } from './ProductImage';

const FLEXI_RUB_AREAS = [
  'Neck discomfort',
  'Shoulder stiffness',
  'Back pain and lower-back discomfort',
  'Knee discomfort',
  'Muscle soreness',
  'Joint stiffness',
  'Elbow discomfort',
  'Muscle tension after exercise',
  'Everyday muscular discomfort',
];

const KNEE_JOINT_CONCERNS = [
  'Knee pain and stiffness',
  'Age-related joint discomfort',
  'Difficulty climbing stairs',
  'Difficulty sitting cross-legged',
  'Lower-back discomfort',
  'Neck discomfort',
  'Joint stiffness after inactivity',
  'Bone-health concerns',
  'Musculoskeletal recovery discussions',
];

export function OrthopedicCoverageSections() {
  const { products, navigate, addToCart } = useStore();
  const [selectedAreaId, setSelectedAreaId] = useState<string>(BODY_AREA_CONCERNS[0].id);

  const flexiRub = products.find((p) => p.slug === 'flexi-rub');
  const kneeJoint = products.find((p) => p.slug === 'knee-joint-care');
  const selectedArea =
    BODY_AREA_CONCERNS.find((a) => a.id === selectedAreaId) ?? BODY_AREA_CONCERNS[0];

  const primaryProduct =
    selectedArea.primaryProductSlug === 'flexi-rub' ? flexiRub : kneeJoint;
  const secondaryProduct =
    selectedArea.secondaryProductSlug === 'flexi-rub' ? flexiRub : kneeJoint;

  const formatNote = (slug: string) =>
    slug === 'flexi-rub'
      ? 'External massage oil for joint comfort and muscle relaxation.'
      : 'Oral Ayurvedic joint-care formulation.';

  return (
    <>
      {/* INTERACTIVE PROBLEM SELECTION */}
      <section
        id="body-area-explorer"
        className="bg-[#FAF8F4] border-y border-[#DCE2D8] py-14 sm:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-medium text-[#4F6554]">
                Interactive Musculoskeletal &amp; Orthopedic Concern Guide
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
                SELECT A BODY AREA TO FIND RELEVANT CARE
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#526258] max-w-[44ch]">
              Click any region below to see common everyday concerns and compare external massage oil
              versus daily oral Ayurvedic support.
            </p>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
            role="tablist"
            aria-label="Select a body area"
          >
            {BODY_AREA_CONCERNS.map((area) => {
              const isSelected = area.id === selectedArea.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedAreaId(area.id)}
                  className={`text-left rounded-xl border p-4 sm:p-5 transition-colors flex flex-col justify-between gap-2 min-h-[96px] ${
                    isSelected
                      ? 'bg-[#163024] border-[#163024] text-white'
                      : 'bg-white border-[#DCE2D8] text-[#14231B] hover:border-[#163024]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3
                      className={`text-sm sm:text-base font-semibold leading-snug ${
                        isSelected ? 'text-white' : 'text-[#14231B]'
                      }`}
                    >
                      {area.label}
                    </h3>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        isSelected ? 'text-[#E7B570]' : 'text-[#4F6554]'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Explore'}
                    </span>
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isSelected ? 'text-[#D3DDD6]' : 'text-[#526258]'
                    }`}
                  >
                    {area.regionSubtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Interactive Detail Panel */}
          <div
            role="tabpanel"
            aria-label={`${selectedArea.label} product guidance`}
            className="bg-white border border-[#DCE2D8] rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-6 border-b border-[#DCE2D8]">
              <div className="lg:col-span-5 space-y-3">
                <p className="text-xs font-medium text-[#C87A19]">Selected Area Guidance</p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#14231B]">
                  {selectedArea.label}
                </h3>
                <p className="text-sm text-[#526258] leading-relaxed">
                  {selectedArea.guidanceSummary}
                </p>
              </div>
              <div className="lg:col-span-7 space-y-2.5">
                <p className="text-xs font-medium text-[#4F6554]">
                  Common Orthopedic &amp; Everyday Concerns Addressed in Discussions
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedArea.concerns.map((concern) => (
                    <li
                      key={concern}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#14231B] bg-[#FAF8F4] border border-[#EFF2EC] rounded-lg px-3.5 py-2.5"
                    >
                      <Check
                        className="w-4 h-4 text-[#163024] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{concern}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { roleLabel: 'Primary Suggested Option', product: primaryProduct },
                { roleLabel: 'Complementary Care Option', product: secondaryProduct },
              ].map(({ roleLabel, product }) => {
                if (!product) return null;
                const isExternal = product.slug === 'flexi-rub';
                return (
                  <div
                    key={product.id}
                    className="border border-[#DCE2D8] rounded-xl p-4 sm:p-5 bg-[#FAF8F4] flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-white border border-[#DCE2D8] p-1.5 shrink-0 flex items-center justify-center">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-medium text-[#4F6554]">
                          {roleLabel} · {isExternal ? 'External Massage Oil' : 'Oral Ayurvedic Formulation'}
                        </p>
                        <h4 className="text-base font-semibold text-[#14231B]">{product.name}</h4>
                        <p className="text-xs text-[#526258] leading-relaxed">
                          {formatNote(product.slug)}
                        </p>
                        <p className="text-sm font-mono-num font-semibold text-[#14231B] pt-0.5">
                          ₹{product.price} · {product.packInfo}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/products/${product.slug}`)}
                        className="flex-1 py-2.5 px-4 rounded-lg border border-[#163024] text-[#163024] hover:bg-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <span>View Product</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={product.stock <= 0}
                        onClick={() => addToCart(product.id, 1, true)}
                        className="flex-1 py-2.5 px-4 rounded-lg bg-[#163024] hover:bg-[#0F231A] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-[#526258] leading-relaxed border-t border-[#EFF2EC] pt-4">
              Note: Concerns listed above represent common everyday musculoskeletal and joint-comfort
              needs. OrthoZing Ayurvedic formulations support general joint mobility and muscle
              relaxation and are not intended to heal fractures, reverse arthritis, or guarantee pain
              cure.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION: ORTHOZING FLEXI-RUB – MASSAGE OIL */}
      <section className="bg-white border-b border-[#DCE2D8] py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4 items-center">
            <figure className="bg-[#FAF8F4] border border-[#DCE2D8] rounded-2xl p-2.5 sm:p-3 space-y-2">
              <div className="w-full max-w-[220px] mx-auto aspect-[3/4] rounded-xl overflow-hidden bg-white">
                <ProductImage
                  src={BRAND_IMAGES.flexiRubBodyMap}
                  alt="Human body illustration highlighting neck, shoulders, elbows, upper back, lower back, and knees for Flexi-Rub massage"
                  className="w-full h-full object-contain"
                />
              </div>
              <figcaption className="text-[11px] sm:text-xs text-[#526258] text-center leading-snug">
                Highlighted External Comfort Areas
              </figcaption>
            </figure>

            <figure className="bg-[#FAF8F4] border border-[#DCE2D8] rounded-2xl p-2.5 sm:p-3 space-y-2">
              <div className="w-full max-w-[220px] mx-auto aspect-[3/4] rounded-xl overflow-hidden bg-white p-2 flex items-center justify-center">
                <ProductImage
                  src={flexiRub?.image ?? BRAND_IMAGES.flexiRub}
                  alt="OrthoZing Flexi-Rub Ayurvedic Massage Oil 60 ml bottle"
                  className="w-full h-full object-contain"
                />
              </div>
              <figcaption className="text-[11px] sm:text-xs text-[#526258] text-center leading-snug">
                60 ml External Massage Oil
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium text-[#4F6554]">
              OrthoZing Flexi-Rub · External Ayurvedic Massage Oil
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
              ONE OIL. EVERYDAY JOINT &amp; MUSCLE COMFORT.
            </h2>
            <p className="text-sm sm:text-base text-[#526258] leading-relaxed">
              Formulated for targeted external massage across upper-body, spinal, and weight-bearing
              musculature—delivering soothing Sesame, Castor, Nilgiri, Kapoor, and Ginger oil warmth.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FLEXI_RUB_AREAS.map((area) => (
                <div
                  key={area}
                  className="flex items-start gap-2 text-xs sm:text-sm text-[#14231B] bg-[#FAF8F4] border border-[#EFF2EC] rounded-lg px-3 py-2"
                >
                  <Check className="w-4 h-4 text-[#C87A19] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{area}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <span className="text-xl font-mono-num font-bold text-[#14231B] mr-2">
                ₹{flexiRub?.price ?? 199}
              </span>
              <button
                type="button"
                onClick={() => navigate('/products/flexi-rub')}
                className="px-5 py-2.5 rounded-lg border border-[#163024] text-[#163024] hover:bg-[#FAF8F4] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                View Product
              </button>
              <button
                type="button"
                disabled={(flexiRub?.stock ?? 1) <= 0}
                onClick={() => flexiRub && addToCart(flexiRub.id, 1, true)}
                className="px-5 py-2.5 rounded-lg bg-[#163024] hover:bg-[#0F231A] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>Add to Cart</span>
              </button>
            </div>
            <p className="text-xs text-[#526258]">
              External topical oil for joint comfort and muscle relaxation. Not for open wounds or
              curative claims.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION: ORTHOZING KNEE & JOINT CARE */}
      <section className="bg-[#EFF2EC] border-b border-[#DCE2D8] py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
            <p className="text-xs font-medium text-[#4F6554]">
              OrthoZing Knee &amp; Joint Care · Oral Ayurvedic Formulation
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14231B]">
              SUPPORTING YOUR JOINT-HEALTH JOURNEY.
            </h2>
            <p className="text-sm sm:text-base text-[#526258] leading-relaxed">
              A 7-herb standardised oral tablet with Hadjod, Sallaki, Rasna, Curcumin, and Guggul
              for everyday mobility across major weight-bearing and spinal joints—not limited to knees
              alone.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {KNEE_JOINT_CONCERNS.map((concern) => (
                <div
                  key={concern}
                  className="flex items-start gap-2 text-xs sm:text-sm text-[#14231B] bg-white border border-[#DCE2D8] rounded-lg px-3 py-2"
                >
                  <Check className="w-4 h-4 text-[#163024] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{concern}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <span className="text-xl font-mono-num font-bold text-[#14231B] mr-2">
                ₹{kneeJoint?.price ?? 315}
              </span>
              <button
                type="button"
                onClick={() => navigate('/products/knee-joint-care')}
                className="px-5 py-2.5 rounded-lg border border-[#163024] text-[#163024] hover:bg-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                View Product
              </button>
              <button
                type="button"
                disabled={(kneeJoint?.stock ?? 1) <= 0}
                onClick={() => kneeJoint && addToCart(kneeJoint.id, 1, true)}
                className="px-5 py-2.5 rounded-lg bg-[#C87A19] hover:bg-[#AD650D] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>Add to Cart</span>
              </button>
            </div>
            <p className="text-xs text-[#526258]">
              Oral Ayurvedic formulation supporting everyday joint comfort and flexibility; not
              intended for fracture healing, arthritis reversal, or guaranteed pain relief.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4 items-center order-1 lg:order-2">
            <figure className="bg-white border border-[#DCE2D8] rounded-2xl p-2.5 sm:p-3 space-y-2">
              <div className="w-full max-w-[220px] mx-auto aspect-[3/4] rounded-xl overflow-hidden bg-[#FAF8F4]">
                <ProductImage
                  src={BRAND_IMAGES.kneeJointAnatomyMulti}
                  alt="Anatomical illustration highlighting knees, hips, spine, cervical neck, and shoulders"
                  className="w-full h-full object-contain"
                />
              </div>
              <figcaption className="text-[11px] sm:text-xs text-[#526258] text-center leading-snug">
                Major Joints: Spine, Hips, Shoulders &amp; Knees
              </figcaption>
            </figure>

            <figure className="bg-white border border-[#DCE2D8] rounded-2xl p-2.5 sm:p-3 space-y-2">
              <div className="w-full max-w-[220px] mx-auto aspect-[3/4] rounded-xl overflow-hidden bg-white p-2 flex items-center justify-center">
                <ProductImage
                  src={kneeJoint?.image ?? BRAND_IMAGES.kneeJointCare}
                  alt="OrthoZing Knee & Joint Care Herbal Tablets pack and bottle"
                  className="w-full h-full object-contain"
                />
              </div>
              <figcaption className="text-[11px] sm:text-xs text-[#526258] text-center leading-snug">
                Oral Ayurvedic Joint Tablets
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    </>
  );
}
