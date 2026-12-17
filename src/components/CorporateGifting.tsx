import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  MessageSquareQuote,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { CORPORATE_PRODUCTS } from '../data/corporateCatalog';
import {
  CorporateInquiry,
  CorporateProductCategory,
} from '../types/store';
import { SafeImage } from './BrandMark';

interface CorporateCatalogProps {
  shortlistedIds: string[];
  onToggleShortlist: (id: string) => void;
  onAskForPrice: (id: string) => void;
}

interface BulkConciergeSectionProps {
  shortlistedIds: string[];
  onToggleShortlist: (id: string) => void;
  onSubmitInquiry: (inquiry: Omit<CorporateInquiry, 'id' | 'submittedAt'>) => CorporateInquiry;
}

const CORPORATE_CATEGORIES: CorporateProductCategory[] = [
  'All',
  'Bags & Backpacks',
  'Gadgets & Tech',
  'Drinkware',
  'Apparel & Merch',
  'Stationery & Desk',
  'Swag & Welcome Kits',
];

const OCCASIONS = [
  'Employee Onboarding & Welcome Kits',
  'Christmas & New Year Corporate Hampers',
  'Diwali & Festive Bulk Gifting',
  'Client Appreciation & Leadership Suites',
  'Offsites, Conferences & Team Merch',
];

export function CorporateGifting({
  shortlistedIds,
  onToggleShortlist,
  onAskForPrice,
}: CorporateCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<CorporateProductCategory>('All');
  const [corpSearch, setCorpSearch] = useState('');
  const [showAllProducts, setShowAllProducts] = useState(false);

  const filteredCorporateProducts = useMemo(() => {
    const q = corpSearch.trim().toLowerCase();
    return CORPORATE_PRODUCTS.filter((item) => {
      const matchesCat = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.brandingMethod.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [activeCategory, corpSearch]);

  const displayedProducts = useMemo(() => {
    if (showAllProducts || activeCategory !== 'All' || corpSearch.trim()) {
      return filteredCorporateProducts;
    }
    return filteredCorporateProducts.slice(0, 6);
  }, [filteredCorporateProducts, showAllProducts, activeCategory, corpSearch]);

  const shortlistedProducts = useMemo(
    () => CORPORATE_PRODUCTS.filter((p) => shortlistedIds.includes(p.id)),
    [shortlistedIds]
  );

  const handleAskForPriceClick = (id: string) => {
    onAskForPrice(id);
    const formEl = document.getElementById('corporate-quote-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="corporate-gifting"
      className="py-16 lg:py-24 bg-[#F2EFE7] border-b border-[#E4DFD3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* CORPORATE PRODUCT CATALOG */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wider text-[#C86D51] mb-2">
                Corporate Gifting & Branded Swag Catalog
                <span className="mx-2 text-[#2B2B2B]/30" aria-hidden="true">·</span>
                {CORPORATE_PRODUCTS.length} Brandable Essentials
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E3A5F] tracking-tight text-balance">
                Custom Corporate Merchandise & Swag Kits
              </h2>
              <p className="text-sm sm:text-base text-[#5E5B55] mt-2.5 leading-relaxed">
                Explore laptop backpacks, MagSafe tech gadgets, insulated drinkware, heavyweight team apparel, executive desk essentials, and ready-to-brand welcome kits—tailored to your volume and branding brief.
              </p>
            </div>

            {/* Search within corporate catalog */}
            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 text-[#5E5B55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="corp-catalog-search" className="sr-only">
                Search corporate gifting products
              </label>
              <input
                id="corp-catalog-search"
                type="search"
                value={corpSearch}
                onChange={(e) => setCorpSearch(e.target.value)}
                placeholder="Search backpacks, hoodies, tech..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-xs sm:text-sm text-[#2B2B2B]"
              />
            </div>
          </div>

          {/* Corporate Category Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-7 border-b border-[#E4DFD3]">
            <div className="flex flex-wrap items-center gap-1.5">
              {CORPORATE_CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                const count =
                  cat === 'All'
                    ? CORPORATE_PRODUCTS.length
                    : CORPORATE_PRODUCTS.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#1E3A5F] text-[#F9F7F2]'
                        : 'bg-[#FFFFFF] text-[#2B2B2B] border border-[#E4DFD3] hover:border-[#1E3A5F]'
                    }`}
                  >
                    {cat} <span className="opacity-70 tabular-nums">({count})</span>
                  </button>
                );
              })}
            </div>

            {shortlistedProducts.length > 0 && (
              <a
                href="#corporate-quote-form"
                className="text-xs font-semibold text-[#1E3A5F] hover:underline whitespace-nowrap shrink-0 tabular-nums"
              >
                {shortlistedProducts.length} {shortlistedProducts.length === 1 ? 'item' : 'items'} in price inquiry ↓
              </a>
            )}
          </div>

          {/* Corporate Products Grid */}
          {displayedProducts.length === 0 ? (
            <div className="py-12 text-center bg-[#FFFFFF] rounded-2xl border border-[#E4DFD3] px-6">
              <p className="font-serif text-lg text-[#1E3A5F]">
                No corporate merchandise matched “{corpSearch}”
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setCorpSearch('');
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-[#1E3A5F] text-[#F9F7F2] text-xs font-medium cursor-pointer"
              >
                Reset Corporate Catalog
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedProducts.map((item) => {
                  const isShortlisted = shortlistedIds.includes(item.id);
                  return (
                    <article
                      key={item.id}
                      className={`group rounded-xl overflow-hidden bg-[#FFFFFF] border flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                        isShortlisted ? 'border-[#1E3A5F]' : 'border-[#E4DFD3]'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE3]">
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          className={`w-full h-full object-cover ${item.imagePosition || 'object-center'} transition-transform duration-300 group-hover:scale-[1.03]`}
                          fallbackTitle={item.name}
                        />
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#5E5B55] flex-wrap">
                            <span className="text-[#C86D51] font-medium">
                              {item.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">MOQ {item.moq}</span>
                          </div>

                          <h3 className="font-serif text-lg font-semibold text-[#2B2B2B] mt-1 leading-snug">
                            {item.name}
                          </h3>

                          <p className="text-xs text-[#5E5B55] mt-1.5 leading-relaxed">
                            {item.description}
                          </p>

                          <p className="text-[11px] text-[#1E3A5F] font-medium mt-2.5">
                            Branding: {item.brandingMethod}
                          </p>
                          <p className="text-[11px] text-[#5E5B55] mt-0.5">
                            {item.specs}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-[#EFECE3] flex items-center justify-between gap-3">
                          <span className="text-xs font-medium text-[#5E5B55]">
                            Custom bulk pricing
                          </span>

                          <div className="flex items-center gap-2 shrink-0">
                            {isShortlisted && (
                              <button
                                type="button"
                                onClick={() => onToggleShortlist(item.id)}
                                className="px-2.5 py-2 rounded-lg text-xs font-medium text-[#5F7A61] bg-[#F2EFE7] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                title="Remove from quote shortlist"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Added
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleAskForPriceClick(item.id)}
                              className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <MessageSquareQuote className="w-3.5 h-3.5" />
                              Ask for Price
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {activeCategory === 'All' &&
                !corpSearch.trim() &&
                filteredCorporateProducts.length > 6 && (
                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllProducts((prev) => !prev)}
                      className="px-6 py-3 rounded-lg border border-[#1E3A5F] bg-[#FFFFFF] hover:bg-[#1E3A5F] text-[#1E3A5F] hover:text-[#F9F7F2] text-sm font-medium transition-colors cursor-pointer"
                    >
                      {showAllProducts
                        ? 'Show Featured 6 Items'
                        : `View All ${filteredCorporateProducts.length} Corporate Products`}
                    </button>
                  </div>
                )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export function BulkConciergeSection({
  shortlistedIds,
  onToggleShortlist,
  onSubmitInquiry,
}: BulkConciergeSectionProps) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [quantity, setQuantity] = useState('50–150 units');
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [giftOfChoicePortal, setGiftOfChoicePortal] = useState(false);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<CorporateInquiry | null>(null);

  const shortlistedProducts = useMemo(
    () => CORPORATE_PRODUCTS.filter((p) => shortlistedIds.includes(p.id)),
    [shortlistedIds]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company.trim() || !email.trim()) {
      setError('Please enter your name, company, and work email address.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid work email address.');
      return;
    }
    setError(null);
    const saved = onSubmitInquiry({
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      quantity,
      occasion,
      notes: notes.trim(),
      shortlistedProducts: shortlistedProducts.map((p) => p.name),
      giftOfChoicePortal,
    });
    setSubmittedRecord(saved);
    setName('');
    setCompany('');
    setEmail('');
    setNotes('');
  };

  return (
    <section
      id="corporate-quote-form"
      className="py-16 lg:py-24 bg-[#FFFFFF] border-b border-[#E4DFD3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left 5 Columns: Editorial Corporate Offer */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#C86D51] mb-2">
              Bulk &amp; Enterprise Concierge
              <span className="mx-2 text-[#2B2B2B]/30" aria-hidden="true">·</span>
              MOQ 25 Units
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E3A5F] tracking-tight text-balance">
              End-to-End Swag Management &amp; Fulfillment
            </h2>
            <p className="text-sm sm:text-base text-[#5E5B55] mt-3 leading-relaxed">
              Click “Ask for Price” on any backpacks, gadgets, apparel, or curated boxes in our corporate catalog—we share tailored bulk pricing, instant digital logo mockups, GST billing, and doorstep pan-India delivery.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium">
              <a
                href="tel:+917982747287"
                className="inline-flex items-center gap-1.5 text-[#1E3A5F] hover:text-[#C86D51] transition-colors tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#C86D51]" />
                Concierge: +91-7982747287
              </a>
              <a
                href="#corporate-gifting"
                className="text-[#5E5B55] hover:text-[#1E3A5F] underline underline-offset-2 transition-colors"
              >
                Browse Corporate Catalog ↓
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4DFD3] space-y-4">
            {[
              {
                title: '01. Instant Logo Mockups & Custom Packaging',
                desc: 'Laser engraving, embroidery, UV print, and custom-branded rigid boxes tailored to your exact brand guidelines.',
              },
              {
                title: '02. Gift-of-Choice Redemption Portal',
                desc: 'Send one curated link so employees or clients pick their preferred gift and hoodie size—zero spreadsheets or sizing guesswork.',
              },
              {
                title: '03. GST Billing, Multi-Address Dispatch & Trees Planted',
                desc: 'Deliver to head offices or remote homes across 12,000+ pin codes with a verified tree-planting certificate for every campaign.',
              },
            ].map((item) => (
              <div key={item.title}>
                <h3 className="font-serif text-base font-semibold text-[#1E3A5F]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5E5B55] mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right 7 Columns: Quick Inquiry Form with Live Shortlist */}
        <div className="lg:col-span-7">
          <div className="bg-[#F9F7F2] rounded-2xl border border-[#E4DFD3] p-6 sm:p-8 lg:p-10">
              {submittedRecord ? (
                <div className="py-6 space-y-5">
                  <div className="flex items-center gap-3 text-[#5F7A61]">
                    <CheckCircle2 className="w-7 h-7 shrink-0" />
                    <h3 className="font-serif text-2xl font-semibold text-[#1E3A5F]">
                      Price Quote Request Received
                    </h3>
                  </div>

                  <p className="text-sm text-[#5E5B55] leading-relaxed">
                    Thank you, <span className="font-semibold text-[#2B2B2B]">{submittedRecord.name}</span>. Our corporate gifting concierge has received your inquiry for{' '}
                    <span className="font-semibold text-[#2B2B2B]">{submittedRecord.company}</span> ({submittedRecord.quantity}) and will send tailored bulk pricing and digital logo mockups within 4 business hours.
                  </p>

                  <div className="p-4 rounded-xl bg-[#F9F7F2] border border-[#E4DFD3] space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <p className="text-[#5E5B55]">Inquiry Reference</p>
                        <p className="font-semibold text-[#1E3A5F] mt-0.5 tabular-nums">
                          {submittedRecord.id}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#5E5B55]">Occasion</p>
                        <p className="font-medium text-[#2B2B2B] mt-0.5">
                          {submittedRecord.occasion}
                        </p>
                      </div>
                    </div>

                    {submittedRecord.shortlistedProducts &&
                      submittedRecord.shortlistedProducts.length > 0 && (
                        <div className="pt-2 border-t border-[#E4DFD3]">
                          <p className="text-[#5E5B55] mb-1">Products Requested for Pricing</p>
                          <p className="font-medium text-[#2B2B2B]">
                            {submittedRecord.shortlistedProducts.join(' · ')}
                          </p>
                        </div>
                      )}

                    {submittedRecord.giftOfChoicePortal && (
                      <p className="text-[#5F7A61] font-medium">
                        Included: Gift-of-Choice Employee Redemption Link Demo
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="px-5 py-2.5 rounded-lg border border-[#1E3A5F] text-xs font-medium text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-[#F9F7F2] transition-colors cursor-pointer"
                  >
                    Submit Another Price Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-[#1E3A5F]">
                      Ask for Price & Digital Logo Mockups
                    </h3>
                    <p className="text-xs text-[#5E5B55] mt-1">
                      Share your quantity and occasion to receive custom tiered pricing and GST quotation.
                    </p>
                  </div>

                  {/* Live Shortlisted Products Strip (No Prices Shown) */}
                  {shortlistedProducts.length > 0 && (
                    <div className="p-4 rounded-xl bg-[#F9F7F2] border border-[#E4DFD3] space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#1E3A5F] tabular-nums">
                          Products Selected for Price Quote ({shortlistedProducts.length})
                        </span>
                        <span className="text-[#5E5B55]">Custom tiered pricing</span>
                      </div>
                      <ul className="space-y-1.5">
                        {shortlistedProducts.map((p) => (
                          <li
                            key={p.id}
                            className="flex items-center justify-between gap-2 text-xs text-[#2B2B2B]"
                          >
                            <span className="truncate">
                              {p.name}{' '}
                              <span className="text-[#5E5B55] tabular-nums">
                                (MOQ {p.moq})
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleShortlist(p.id)}
                              aria-label={`Remove ${p.name} from price quote`}
                              className="text-[#5E5B55] hover:text-[#C86D51] p-0.5 cursor-pointer shrink-0"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-[#FDF3EF] border border-[#C86D51]/40 text-xs text-[#9C4429] font-medium"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="corp-name"
                        className="block text-xs font-medium text-[#2B2B2B] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="corp-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Priya Sharma"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm text-[#2B2B2B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="corp-company"
                        className="block text-xs font-medium text-[#2B2B2B] mb-1.5"
                      >
                        Company / Organization *
                      </label>
                      <input
                        id="corp-company"
                        type="text"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Aranya Labs Pvt. Ltd."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm text-[#2B2B2B]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="corp-email"
                        className="block text-xs font-medium text-[#2B2B2B] mb-1.5"
                      >
                        Work Email *
                      </label>
                      <input
                        id="corp-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="priya@aranyalabs.in"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm text-[#2B2B2B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="corp-quantity"
                        className="block text-xs font-medium text-[#2B2B2B] mb-1.5"
                      >
                        Quantity Needed
                      </label>
                      <select
                        id="corp-quantity"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm text-[#2B2B2B]"
                      >
                        <option value="25–50 units">25–50 units</option>
                        <option value="50–150 units">50–150 units</option>
                        <option value="150–500 units">150–500 units</option>
                        <option value="500+ units">500+ units</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="corp-occasion"
                      className="block text-xs font-medium text-[#2B2B2B] mb-1.5"
                    >
                      Occasion
                    </label>
                    <select
                      id="corp-occasion"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm text-[#2B2B2B]"
                    >
                      {OCCASIONS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Gift-of-Choice Redemption Portal Toggle */}
                  <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F9F7F2] border border-[#E4DFD3] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={giftOfChoicePortal}
                      onChange={(e) => setGiftOfChoicePortal(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#1E3A5F] cursor-pointer"
                    />
                    <span className="text-xs text-[#2B2B2B] leading-relaxed">
                      <strong className="font-semibold text-[#1E3A5F]">
                        Include a Gift-of-Choice Redemption Link
                      </strong>{' '}
                      — let recipients choose their own gift, hoodie size, and delivery address directly.
                    </span>
                  </label>

                  <div>
                    <label
                      htmlFor="corp-notes"
                      className="block text-xs font-medium text-[#2B2B2B] mb-1.5"
                    >
                      Target Budget or Branding Notes (Optional)
                    </label>
                    <textarea
                      id="corp-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g., Embroidered logo on backpacks & hoodies, delivery across Mumbai and Bengaluru..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm text-[#2B2B2B] resize-none"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-[#5E5B55]">
                      GST invoice ready · Free digital logo mockups
                    </p>
                    <button
                      type="submit"
                      className="px-6 py-3 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Ask for Price
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}
          </div>
        </div>
      </div>
    </section>
  );
}
