import React, { useState } from 'react';
import {
  Menu,
  Phone,
  Search,
  ShoppingBag,
  Sprout,
  User,
  X,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { FluteLeafLogo } from './BrandMark';
import { ProductCategory } from '../types/store';

interface HeaderProps {
  cartCount: number;
  userTreesPlanted: number;
  authUser: FirebaseUser | null;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenImpact: () => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
  onNavigateCategory: (category: ProductCategory) => void;
}

export function Header({
  cartCount,
  userTreesPlanted,
  authUser,
  onOpenCart,
  onOpenSearch,
  onOpenImpact,
  onOpenProfile,
  onOpenAuth,
  onNavigateCategory,
}: HeaderProps) {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const firstName = authUser?.displayName?.split(' ')[0] || authUser?.email?.split('@')[0];

  const handleNavClick = (sectionId: string, category?: ProductCategory) => {
    setMobileMenuOpen(false);
    if (category) {
      onNavigateCategory(category);
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Slim dismissible top announcement bar with top-right phone */}
      {bannerVisible && (
        <div className="bg-[#1E3A5F] text-[#F9F7F2] h-9 text-xs tracking-wide">
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <p className="truncate font-normal">
              Curated Gift Hampers
              <span className="hidden sm:inline">
                <span className="mx-2 text-[#F9F7F2]/50" aria-hidden="true">·</span>
                Pan-India Multi-Address Delivery
              </span>
              <span className="hidden md:inline">
                <span className="mx-2 text-[#F9F7F2]/50" aria-hidden="true">·</span>
                Plant a Tree with Every Order
              </span>
            </p>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href="tel:+917982747287"
                className="inline-flex items-center gap-1.5 font-medium text-[#F9F7F2] hover:text-[#B6CEB8] transition-colors whitespace-nowrap shrink-0 tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#C86D51]" />
                <span>+91-7982747287</span>
              </a>
              <button
                type="button"
                onClick={() => setBannerVisible(false)}
                aria-label="Dismiss announcement"
                className="p-1 text-[#F9F7F2]/75 hover:text-[#F9F7F2] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main 3-zone top navigation bar */}
      <header className="bg-[#F9F7F2]/95 backdrop-blur-md border-b border-[#E4DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Left Menu Toggle + Brand Wordmark & Emblem */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden w-10 h-10 -ml-2 flex items-center justify-center rounded-lg text-[#2B2B2B] hover:bg-[#EFECE3] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
            >
              <FluteLeafLogo className="w-10 h-10 transition-transform duration-200 group-hover:scale-105" />
              <span className="font-serif text-xl font-semibold tracking-tight text-[#1E3A5F]">
                The Blue Flute
              </span>
            </a>
          </div>

          {/* Zone 2: 5 Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#2B2B2B]"
          >
            <button
              type="button"
              onClick={() => handleNavClick('marketplace', 'All')}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1E3A5F] hover:text-[#1E3A5F] transition-colors cursor-pointer"
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('build-your-box')}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1E3A5F] hover:text-[#1E3A5F] transition-colors cursor-pointer"
            >
              Build Your Box
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('marketplace', 'Festive & Celebrations')}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1E3A5F] hover:text-[#1E3A5F] transition-colors cursor-pointer"
            >
              Festive Gifts
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('individual-products')}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1E3A5F] hover:text-[#1E3A5F] transition-colors cursor-pointer"
            >
              Single Items
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('corporate-gifting')}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1E3A5F] hover:text-[#1E3A5F] transition-colors cursor-pointer"
            >
              Corporate Gifting
            </button>
          </nav>

          {/* Zone 3: Utility Icons & Primary Shopping Bag Action */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search gift hampers and collections"
              className="w-10 h-10 flex items-center justify-center rounded-lg text-[#2B2B2B] hover:bg-[#EFECE3] hover:text-[#1E3A5F] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={onOpenImpact}
              aria-label={`Your Tree Grove: ${userTreesPlanted} trees planted`}
              title="Trees Planted With Your Orders"
              className="h-10 px-2.5 flex items-center gap-1.5 rounded-lg text-[#5F7A61] hover:bg-[#EFECE3] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sprout className="w-[18px] h-[18px]" strokeWidth={1.8} />
              <span className="hidden sm:inline text-xs font-semibold tabular-nums text-[#2B2B2B]">
                {userTreesPlanted}
              </span>
            </button>

            {authUser ? (
              <button
                type="button"
                onClick={onOpenProfile}
                aria-label="Account and order history"
                className="h-10 px-2.5 flex items-center gap-1.5 rounded-lg text-[#1E3A5F] hover:bg-[#EFECE3] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <User className="w-[18px] h-[18px]" strokeWidth={1.9} />
                <span className="hidden md:inline text-xs font-medium max-w-[90px] truncate">
                  {firstName || 'Account'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                aria-label="Sign in with Email, Google, or Apple"
                className="h-10 px-2.5 flex items-center gap-1.5 rounded-lg text-[#2B2B2B] hover:bg-[#EFECE3] hover:text-[#1E3A5F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <User className="w-[18px] h-[18px]" strokeWidth={1.8} />
                <span className="hidden md:inline text-xs font-medium">Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="h-10 px-3.5 sm:px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.9} />
              <span className="hidden sm:inline">Bag</span>
              <span className="tabular-nums font-semibold">({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[#E4DFD3] bg-[#F9F7F2] px-4 py-4 space-y-1"
          >
            {[
              { label: 'Curated Collections', id: 'marketplace', cat: 'All' as ProductCategory },
              { label: 'Single Items', id: 'individual-products' },
              { label: 'Build Your Box', id: 'build-your-box' },
              { label: 'Festive & Celebrations', id: 'marketplace', cat: 'Festive & Celebrations' as ProductCategory },
              { label: 'Corporate Gifting', id: 'corporate-gifting' },
              { label: 'Our Promise', id: 'our-impact' },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.id, item.cat)}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#2B2B2B] hover:bg-[#EFECE3] hover:text-[#1E3A5F] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (authUser) {
                  onOpenProfile();
                } else {
                  onOpenAuth();
                }
              }}
              className="w-full text-left flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#1E3A5F] hover:bg-[#EFECE3] transition-colors cursor-pointer"
            >
              <User className="w-4 h-4 text-[#5F7A61]" />
              {authUser ? `Your Account (${firstName || 'Signed In'})` : 'Sign In / Create Account'}
            </button>
            <a
              href="tel:+917982747287"
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#1E3A5F] hover:bg-[#EFECE3] transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#C86D51]" />
              Concierge: +91-7982747287
            </a>
          </nav>
        )}
      </header>
    </div>
  );
}
