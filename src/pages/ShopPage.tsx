import React, { useState } from 'react';
import { ArrowRight, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductImage } from '../components/ProductImage';

export function ShopPage() {
  const { products, settings, navigate, addToCart } = useStore();
  const [formatFilter, setFormatFilter] = useState<'ALL' | 'Tablets' | 'Capsules' | 'Massage Oil'>('ALL');

  const filtered =
    formatFilter === 'ALL'
      ? products
      : products.filter((p) => p.format === formatFilter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-10">
      {/* Breadcrumb */}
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
        <span className="text-[#14231B] font-medium">Shop All Products</span>
      </nav>

      {/* Header & Offer Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DCE2D8]">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14231B]">
            OrthoZing Ayurvedic Range
          </h1>
          <p className="text-sm sm:text-base text-[#526258]">
            Four targeted formulations for knee mobility, cartilage health, uric acid balance, and
            everyday muscle comfort.
          </p>
        </div>

        {settings.autoOfferEnabled && (
          <div className="bg-[#EFF2EC] border border-[#DCE2D8] rounded-xl px-4 py-3 flex items-center gap-3 text-xs text-[#163024]">
            <Tag className="w-4 h-4 text-[#C87A19] shrink-0" aria-hidden="true" />
            <span>
              <strong>Buy any {settings.autoOfferMinUnits} &amp; save ₹{settings.autoOfferDiscount}</strong>{' '}
              automatically · Free delivery ≥ ₹{settings.freeDeliveryThreshold}
            </span>
          </div>
        )}
      </div>

      {/* Interactive Format Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by product format">
        {(['ALL', 'Tablets', 'Capsules', 'Massage Oil'] as const).map((tab) => {
          const active = formatFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFormatFilter(tab)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#163024] text-white'
                  : 'bg-white border border-[#DCE2D8] text-[#526258] hover:text-[#14231B]'
              }`}
            >
              {tab === 'ALL' ? 'All Products' : tab}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filtered.map((product) => (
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
                  className="w-full h-full object-contain"
                />
              </a>
              <div className="p-5 space-y-2">
                <div className="text-xs text-[#4F6554] flex items-center gap-1.5">
                  <span>{product.concernLabel}</span>
                </div>
                <h2 className="text-base font-semibold text-[#14231B]">
                  <a
                    href={`/products/${product.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/products/${product.slug}`);
                    }}
                    className="hover:text-[#C87A19]"
                  >
                    {product.name}
                  </a>
                </h2>
                <p className="text-xs text-[#526258]">{product.packInfo}</p>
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
                <span className="text-xs text-[#526258]">
                  {product.ingredients.length} active ingredients
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/products/${product.slug}`)}
                  className="py-2.5 px-3 rounded-lg border border-[#DCE2D8] text-xs font-semibold text-[#14231B] hover:border-[#163024] inline-flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <span>Details</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product.id, 1, true)}
                  className="py-2.5 px-3 rounded-lg bg-[#163024] hover:bg-[#0F231A] disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
