import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HOME_FAQS } from '../shared/catalog';
import { ProductImage } from '../components/ProductImage';

function Breadcrumb({ label }: { label: string }) {
  const { navigate } = useStore();
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-[#526258] flex items-center gap-2 mb-6">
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
      <span className="text-[#14231B] font-medium">{label}</span>
    </nav>
  );
}

export function AboutPage() {
  const { settings, products, navigate } = useStore();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <Breadcrumb label="About OrthoZing" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-medium text-[#4F6554]">About the Brand</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14231B]">
            Honest Ayurvedic Joint &amp; Muscle Care
          </h1>
          <p className="text-sm sm:text-base text-[#526258] leading-relaxed">
            OrthoZing is formulated and marketed by{' '}
            <strong className="text-[#14231B]">{settings.companyName}</strong> with one clear aim:
            make thoughtfully balanced Ayurvedic joint, cartilage, uric acid, and muscle-care
            formulations easy to understand and convenient to use every day.
          </p>
          <p className="text-sm sm:text-base text-[#526258] leading-relaxed">
            Every product page starts by explaining the everyday movement concern first, discloses
            exact milligram or w/v quantities of each botanical, and avoids unverified medical claims.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-5 py-2.5 rounded-lg bg-[#163024] text-white text-sm font-semibold hover:bg-[#0F231A]"
            >
              Explore All Formulations
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="px-5 py-2.5 rounded-lg border border-[#DCE2D8] text-sm font-semibold text-[#14231B] hover:bg-white"
            >
              Contact Our Team
            </button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[#DCE2D8] bg-white p-4 grid grid-cols-2 gap-3">
            {products.slice(0, 4).map((prod) => (
              <div key={prod.id} className="aspect-[4/3] rounded-xl bg-white border border-[#EFF2EC] p-2">
                <ProductImage
                  src={prod.image}
                  alt={prod.name}
                  className="w-full h-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
        {[
          {
            title: '100% Label Transparency',
            text: 'Full active ingredient breakdowns without hidden proprietary complexes.',
          },
          {
            title: 'Practical Modern Formats',
            text: 'Standardised tablets, capsules, and fast-absorbing herbal oil suited for daily routines.',
          },
          {
            title: 'Automatic Fair Value',
            text: `Buy any ${settings.autoOfferMinUnits} units to unlock ₹${settings.autoOfferDiscount} off automatically without chasing coupon codes.`,
          },
        ].map((card) => (
          <div key={card.title} className="bg-white border border-[#DCE2D8] rounded-xl p-6 space-y-2">
            <h2 className="text-base font-semibold text-[#14231B] font-sans">{card.title}</h2>
            <p className="text-sm text-[#526258] leading-relaxed">{card.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const { settings } = useStore();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Product Guidance');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, mobile, email, subject, message }),
      });
      const data = (await res.json()) as { submission?: { id: string }; error?: string };
      if (!res.ok || !data.submission) {
        setError(data.error || 'Could not submit inquiry.');
        return;
      }
      setSubmittedId(data.submission.id);
      setName('');
      setMobile('');
      setEmail('');
      setMessage('');
    } catch {
      setError('Unable to submit right now. Please reach us on phone or WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Breadcrumb label="Contact Us" />

      <div className="mb-8 space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14231B]">Contact Us</h1>
        <p className="text-sm sm:text-base text-[#526258]">
          Reach OrthoZing Customer Care ({settings.companyName}) for order support or product
          questions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#DCE2D8] rounded-2xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#163024] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-[#4F6554]">Customer Care Phone</p>
                <p className="text-sm font-semibold text-[#14231B] font-mono-num">
                  {settings.supportPhone}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#163024] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-[#4F6554]">Support Email</p>
                <p className="text-sm font-semibold text-[#14231B]">{settings.supportEmail}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#163024] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-[#4F6554]">Registered Office</p>
                <p className="text-sm text-[#526258] leading-relaxed">{settings.companyAddress}</p>
              </div>
            </div>
            <a
              href={`https://wa.me/${settings.supportWhatsApp}?text=${encodeURIComponent(
                'Hello OrthoZing Support, I need assistance with my order or product choice.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-lg bg-[#163024] hover:bg-[#0F231A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-[#C87A19]" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#DCE2D8] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-[#14231B] font-sans">Send a Message</h2>

          {submittedId && (
            <div className="p-4 rounded-xl bg-[#EFF2EC] border border-[#163024]/20 text-sm text-[#163024] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>
                Thank you! Reference <strong className="font-mono-num">{submittedId}</strong>{' '}
                recorded. Our team will respond shortly.
              </span>
            </div>
          )}

          {error && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cnt-name" className="block text-xs font-medium text-[#14231B] mb-1">
                Full Name *
              </label>
              <input
                id="cnt-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
              />
            </div>
            <div>
              <label htmlFor="cnt-mobile" className="block text-xs font-medium text-[#14231B] mb-1">
                Mobile Number *
              </label>
              <input
                id="cnt-mobile"
                type="tel"
                required
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3.5 py-2.5 text-sm font-mono-num rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cnt-email" className="block text-xs font-medium text-[#14231B] mb-1">
                Email (Optional)
              </label>
              <input
                id="cnt-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
              />
            </div>
            <div>
              <label htmlFor="cnt-subject" className="block text-xs font-medium text-[#14231B] mb-1">
                Topic
              </label>
              <select
                id="cnt-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
              >
                <option value="Product Guidance">Product Guidance</option>
                <option value="Order & Delivery Support">Order &amp; Delivery Support</option>
                <option value="Return / Replacement">Return / Replacement</option>
                <option value="Retail / Pharmacy Partnership">Retail / Pharmacy Partnership</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="cnt-message" className="block text-xs font-medium text-[#14231B] mb-1">
              Message *
            </label>
            <textarea
              id="cnt-message"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE2D8] bg-[#FAF8F4]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-lg bg-[#C87A19] hover:bg-[#AD650D] text-white text-sm font-semibold"
          >
            {submitting ? 'Sending...' : 'Submit Inquiry'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function FaqsPage() {
  const extraFaqs = [
    ...HOME_FAQS,
    {
      category: 'Ingredients',
      question: 'Does OrthoZing Flexi-Rub contain artificial fragrance or mineral oil?',
      answer:
        'Flexi-Rub uses a classical Tila (Sesame) and Castor oil base combined with 11 pure essential oils and CO2-extracted Ginger oil. It is strictly for external use.',
    },
    {
      category: 'Usage',
      question: 'Should tablets and capsules be taken before or after meals?',
      answer:
        'OrthoZing Knee & Joint Care, Carti-Shield, and Uri-Calm are suggested as 1 tablet/capsule twice daily after meals with lukewarm water, or as directed by your physician.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <Breadcrumb label="FAQs" />
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14231B]">
          Frequently Asked Questions
        </h1>
        <p className="text-sm sm:text-base text-[#526258]">
          Clear answers on product selection, ingredients, dosage, shipping, and returns.
        </p>
      </div>

      <div className="space-y-4">
        {extraFaqs.map((item) => (
          <article key={item.question} className="bg-white border border-[#DCE2D8] rounded-xl p-6 space-y-2">
            <p className="text-xs font-medium text-[#4F6554]">{item.category}</p>
            <h2 className="text-base font-semibold text-[#14231B] font-sans">{item.question}</h2>
            <p className="text-sm text-[#526258] leading-relaxed">{item.answer}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function PolicyPage({ type }: { type: 'shipping' | 'returns' | 'privacy' | 'terms' }) {
  const { settings } = useStore();

  const contentMap = {
    shipping: {
      title: 'Shipping & Delivery Policy',
      sections: [
        {
          heading: 'Dispatch Timeline',
          body: 'Orders placed before 2:00 PM IST on business days (Monday–Saturday) are typically packed and dispatched within 24–48 hours from our warehouse.',
        },
        {
          heading: 'Delivery Charges & Free Shipping',
          body: `Orders with a post-discount merchandise total of ₹${settings.freeDeliveryThreshold} or above qualify for FREE DELIVERY. Orders below ₹${settings.freeDeliveryThreshold} carry a flat ₹${settings.deliveryFee} delivery charge across serviceable Indian PIN codes.`,
        },
        {
          heading: 'Estimated Delivery Window',
          body: 'Metro cities generally receive parcels within 2–4 business days; other cities and towns within 4–7 business days. You can track live status on the Track Your Order page.',
        },
      ],
    },
    returns: {
      title: 'Return & Refund Policy',
      sections: [
        {
          heading: 'Damaged, Tampered, or Wrong Items',
          body: 'If your shipment arrives damaged, leaking, seal-broken, or containing an incorrect item, please contact customer care within 7 days of delivery with your Order ID and clear photos.',
        },
        {
          heading: 'Hygiene & Consumable Eligibility',
          body: 'Because Ayurvedic tablets, capsules, and topical oils are healthcare consumables, opened or unsealed bottles cannot be accepted back unless defective upon arrival.',
        },
        {
          heading: 'Refund Processing',
          body: 'Approved refunds for prepaid UPI/Card/Net Banking orders are credited to the original payment source within 5–7 business days. Approved COD refunds are processed via UPI or NEFT.',
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      sections: [
        {
          heading: 'Information We Collect',
          body: `When you place a guest order with ${settings.companyName} (OrthoZing), we collect only the name, mobile number, optional email, and delivery address needed to fulfil and track your shipment.`,
        },
        {
          heading: 'Payment Security',
          body: 'Online payments are processed through encrypted payment gateways. OrthoZing does not store your card CVV, UPI PIN, or net-banking credentials.',
        },
        {
          heading: 'Data Usage & Contact',
          body: `We do not sell customer contact details to third parties. For privacy requests, write to ${settings.supportEmail}.`,
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      sections: [
        {
          heading: 'Store Operator',
          body: `This storefront is operated for OrthoZing by ${settings.companyName}, ${settings.companyAddress}.`,
        },
        {
          heading: 'Pricing & Automatic Offers',
          body: `Product prices are listed in Indian Rupees (INR) inclusive of applicable taxes. Automatic multi-unit offers (such as Buy ${settings.autoOfferMinUnits} & Save ₹${settings.autoOfferDiscount}) apply automatically in cart per active store rules.`,
        },
        {
          heading: 'Wellness & Regulatory Notice',
          body: 'All OrthoZing formulations are Ayurvedic/herbal healthcare products. Product descriptions are informational and not a substitute for professional medical diagnosis or treatment.',
        },
      ],
    },
  }[type];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <Breadcrumb label={contentMap.title} />
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14231B]">
        {contentMap.title}
      </h1>
      <div className="space-y-6">
        {contentMap.sections.map((sec) => (
          <section key={sec.heading} className="bg-white border border-[#DCE2D8] rounded-xl p-6 space-y-2">
            <h2 className="text-base font-semibold text-[#14231B] font-sans">{sec.heading}</h2>
            <p className="text-sm text-[#526258] leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
