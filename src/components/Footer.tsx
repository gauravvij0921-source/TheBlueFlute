import React, { useState } from 'react';
import { ArrowRight, Check, Instagram, Linkedin, Mail, MapPin } from 'lucide-react';
import { FluteLeafLogo } from './BrandMark';
import { ProductCategory } from '../types/store';

interface FooterProps {
  onNavigateCategory: (category: ProductCategory) => void;
}

export function Footer({ onNavigateCategory }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubscribed(true);
    setEmail('');
  };

  const scrollTo = (id: string, category?: ProductCategory) => {
    if (category) onNavigateCategory(category);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#F9F7F2] text-[#2B2B2B] pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Newsletter Banner */}
        <div className="pb-14 border-b border-[#E4DFD3] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-wider text-[#C86D51] mb-2">
              Seasonal Lookbooks & Drops
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E3A5F] text-balance">
              Join The Blue Flute Gifting Circle
            </h2>
            <p className="text-sm text-[#5E5B55] mt-2 max-w-lg leading-relaxed">
              Early access to festive Christmas and Diwali baskets, limited-run artist collaborations, and corporate lookbooks.
            </p>
          </div>

          <div className="lg:col-span-6">
            {subscribed ? (
              <div className="p-4 rounded-xl bg-[#F2EFE7] border border-[#5F7A61]/40 flex items-center gap-3 text-sm text-[#1E3A5F]">
                <Check className="w-5 h-5 text-[#5F7A61] shrink-0" />
                <span>
                  Welcome to The Blue Flute circle. Our seasonal gifting lookbook arrives in your inbox soon.
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-3">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 px-4 py-3 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-sm text-[#2B2B2B]"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Subscribe
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                {error && <p className="text-xs text-[#C86D51]">{error}</p>}
              </form>
            )}
          </div>
        </div>

        {/* Footer Links & Gifting Promise */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-12 gap-10 border-b border-[#E4DFD3]">
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <FluteLeafLogo className="w-10 h-10" />
              <span className="font-serif text-xl font-semibold text-[#1E3A5F]">
                The Blue Flute
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#5E5B55] leading-relaxed">
              <strong>Our Promise:</strong> Elevated artisanal hampers designed to be remembered, direct partnerships with Indian makers, and a native tree planted with every order fulfilled.
            </p>
            <div className="flex items-center gap-3 pt-1 text-[#1E3A5F]">
              <a
                href="#our-impact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo('our-impact');
                }}
                aria-label="Instagram"
                className="w-9 h-9 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] flex items-center justify-center hover:border-[#1E3A5F] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#corporate-gifting"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo('corporate-gifting');
                }}
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] flex items-center justify-center hover:border-[#1E3A5F] transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="mailto:namaste@theblueflute.in"
                aria-label="Email The Blue Flute"
                className="w-9 h-9 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] flex items-center justify-center hover:border-[#1E3A5F] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-serif text-base font-semibold text-[#1E3A5F]">
              Collections
            </h3>
            <ul className="space-y-2 text-sm text-[#5E5B55]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('build-your-box')}
                  className="hover:text-[#1E3A5F] transition-colors cursor-pointer"
                >
                  Build Your Own Box
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('marketplace', 'Festive & Celebrations')}
                  className="hover:text-[#1E3A5F] transition-colors cursor-pointer"
                >
                  Festive &amp; Celebrations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('marketplace', 'Coffee, Tea & Gourmet')}
                  className="hover:text-[#1E3A5F] transition-colors cursor-pointer"
                >
                  Coffee, Tea &amp; Gourmet
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('marketplace', 'Wellness & Signature')}
                  className="hover:text-[#1E3A5F] transition-colors cursor-pointer"
                >
                  Wellness &amp; Signature
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('marketplace', 'Corporate & Executive')}
                  className="hover:text-[#1E3A5F] transition-colors cursor-pointer"
                >
                  Corporate &amp; Executive
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-serif text-base font-semibold text-[#1E3A5F]">
              Studio
            </h3>
            <ul className="space-y-2 text-sm text-[#5E5B55]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('marketplace', 'All')}
                  className="hover:text-[#1E3A5F] transition-colors cursor-pointer"
                >
                  All Ready-to-Ship Gifts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('individual-products')}
                  className="hover:text-[#1E3A5F] transition-colors cursor-pointer"
                >
                  Shop Individual Items
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('corporate-gifting')}
                  className="hover:text-[#1E3A5F] transition-colors cursor-pointer"
                >
                  Corporate Concierge
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('our-impact')}
                  className="hover:text-[#1E3A5F] transition-colors cursor-pointer"
                >
                  Plant a Tree Promise
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-serif text-base font-semibold text-[#1E3A5F]">
              Gifting Studio
            </h3>
            <div className="space-y-2 text-sm text-[#5E5B55]">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C86D51] shrink-0 mt-0.5" />
                <span>Sector 10, Gurugram 122001</span>
              </p>
              <p className="text-xs">
                Dispatch: Pan-India Multi-Address Delivery (3–6 business days)
              </p>
              <p className="text-xs">
                Concierge:{' '}
                <a
                  href="tel:+917982747287"
                  className="font-medium text-[#1E3A5F] hover:underline tabular-nums"
                >
                  +91-7982747287
                </a>
              </p>
              <p className="text-xs">Email: namaste@theblueflute.in</p>
            </div>
          </div>
        </div>

        {/* Quiet Copyright Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5E5B55]">
          <p>© {new Date().getFullYear()} The Blue Flute Studio. All rights reserved.</p>
          <p>Curated Indian Gifting · Plant a Tree with Every Order</p>
        </div>
      </div>
    </footer>
  );
}
