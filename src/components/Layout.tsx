import React, { useState } from 'react';
import { Menu, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { currentPath, navigate, cartCalc, setCartOpen, products, settings } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Shop', path: '/shop' },
    { label: 'Knee Care', path: '/products/knee-joint-care' },
    { label: 'About', path: '/about' },
    { label: 'Track Order', path: '/track-order' },
    { label: 'FAQs', path: '/faqs' },
  ];

  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#14231B]">
      {/* Slim Offer Bar (<= 36px, clean editorial styling) */}
      {settings.autoOfferEnabled && (
        <div className="bg-[#163024] text-[#FAF8F4] text-[11px] sm:text-xs py-1.5 sm:py-2 px-3 sm:px-4 text-center leading-snug">
          <span>
            Buy any {settings.autoOfferMinUnits} &amp; save ₹{settings.autoOfferDiscount}
          </span>
          <span className="mx-1.5 sm:mx-2 text-[#C87A19]" aria-hidden="true">·</span>
          <span>Free delivery ≥ ₹{settings.freeDeliveryThreshold}</span>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#DCE2D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => handleNav(e, '/')}
            className="font-display text-xl font-bold tracking-tight text-[#163024] whitespace-nowrap shrink-0"
          >
            ORTHOZING
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#526258]"
          >
            {navLinks.map((item) => {
              const active = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleNav(e, item.path)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'text-[#163024] border-[#C87A19]'
                      : 'border-transparent hover:text-[#163024] hover:border-[#DCE2D8]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + mobile menu button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping cart with ${cartCalc.totalUnits} items`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#163024] text-white text-xs sm:text-sm font-medium hover:bg-[#0F231A] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Cart</span>
              <span className="font-mono-num">({cartCalc.totalUnits})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg border border-[#DCE2D8] text-[#163024] hover:bg-[#EFF2EC]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#DCE2D8] bg-white px-4 py-4 space-y-1"
          >
            {[
              { label: 'Home', path: '/' },
              { label: 'Shop All Products', path: '/shop' },
              ...products.map((p) => ({ label: p.shortName, path: `/products/${p.slug}` })),
              { label: 'About OrthoZing', path: '/about' },
              { label: 'Track Your Order', path: '/track-order' },
              { label: 'FAQs', path: '/faqs' },
              { label: 'Contact Us', path: '/contact' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNav(e, item.path)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  currentPath === item.path
                    ? 'bg-[#EFF2EC] text-[#163024]'
                    : 'text-[#526258] hover:bg-[#FAF8F4]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#0F231A] text-[#FAF8F4] border-t border-[#1D3C2D] mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <p className="font-display text-xl font-bold tracking-tight text-white">ORTHOZING</p>
            <p className="text-xs text-[#C8D3CB] leading-relaxed">
              Ayurvedic Joint &amp; Muscle Care. Formulations designed with transparent herbal
              ingredients for daily mobility and comfort.
            </p>
            <p className="text-xs text-[#9FB0A5] leading-relaxed">
              Marketed by: <br />
              <strong className="text-[#FAF8F4] font-medium">{settings.companyName}</strong>
              <br />
              {settings.companyAddress}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Products</h3>
            <ul className="space-y-2 text-xs text-[#C8D3CB]">
              <li>
                <a href="/shop" onClick={(e) => handleNav(e, '/shop')} className="hover:text-white">
                  Shop All Products
                </a>
              </li>
              {products.map((p) => (
                <li key={p.id}>
                  <a
                    href={`/products/${p.slug}`}
                    onClick={(e) => handleNav(e, `/products/${p.slug}`)}
                    className="hover:text-white"
                  >
                    {p.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Customer Care &amp; Policies</h3>
            <ul className="space-y-2 text-xs text-[#C8D3CB]">
              <li>
                <a href="/track-order" onClick={(e) => handleNav(e, '/track-order')} className="hover:text-white">
                  Track Your Order
                </a>
              </li>
              <li>
                <a href="/about" onClick={(e) => handleNav(e, '/about')} className="hover:text-white">
                  About OrthoZing
                </a>
              </li>
              <li>
                <a href="/faqs" onClick={(e) => handleNav(e, '/faqs')} className="hover:text-white">
                  FAQs
                </a>
              </li>
              <li>
                <a
                  href="/policies/shipping"
                  onClick={(e) => handleNav(e, '/policies/shipping')}
                  className="hover:text-white"
                >
                  Shipping &amp; Delivery Policy
                </a>
              </li>
              <li>
                <a
                  href="/policies/returns"
                  onClick={(e) => handleNav(e, '/policies/returns')}
                  className="hover:text-white"
                >
                  Return &amp; Refund Policy
                </a>
              </li>
              <li>
                <a
                  href="/policies/privacy"
                  onClick={(e) => handleNav(e, '/policies/privacy')}
                  className="hover:text-white"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/policies/terms"
                  onClick={(e) => handleNav(e, '/policies/terms')}
                  className="hover:text-white"
                >
                  Terms &amp; Conditions
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white mb-3">Support &amp; Connect</h3>
            <div className="space-y-1.5 text-xs text-[#C8D3CB]">
              <p>Phone: {settings.supportPhone}</p>
              <p>Email: {settings.supportEmail}</p>
              <p>Hours: Mon–Sat, 9:30 AM – 6:30 PM IST</p>
            </div>
            <div className="pt-2 flex flex-wrap gap-2">
              <a
                href={`https://wa.me/${settings.supportWhatsApp}?text=${encodeURIComponent(
                  'Hello OrthoZing Support, I have a question about your Ayurvedic joint care products.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1D3C2D] hover:bg-[#274F3B] text-white text-xs font-medium transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#C87A19]" aria-hidden="true" />
                <span>WhatsApp Support</span>
              </a>
              <a
                href="/contact"
                onClick={(e) => handleNav(e, '/contact')}
                className="inline-flex items-center px-3 py-2 rounded-lg border border-[#2C4F3E] text-[#FAF8F4] hover:bg-[#1D3C2D] text-xs font-medium transition-colors"
              >
                Contact Us
              </a>
            </div>
            <div className="pt-2 flex items-center gap-4 text-xs text-[#9FB0A5]">
              <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Instagram
              </a>
              <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Facebook
              </a>
              <a href="/admin" onClick={(e) => handleNav(e, '/admin')} className="hover:text-white">
                Store Admin
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[#1D3C2D] py-4 px-4 sm:px-6 text-center text-xs text-[#9FB0A5]">
          © {new Date().getFullYear()} OrthoZing · {settings.companyName}. Ayurvedic products are not
          intended to diagnose, treat, cure, or prevent any disease.
        </div>
      </footer>
    </div>
  );
}
