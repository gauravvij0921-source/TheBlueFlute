import React, { useEffect, useMemo, useState } from 'react';
import { User as FirebaseUser, sendEmailVerification } from 'firebase/auth';
import {
  Check,
  LogIn,
  LogOut,
  MailCheck,
  PackageCheck,
  Plus,
  Search,
  Sprout,
  User,
  X,
} from 'lucide-react';
import { BOX_GOODIES, CATALOG_PRODUCTS } from '../data/catalog';
import { CORPORATE_PRODUCTS } from '../data/corporateCatalog';
import {
  BoxGoodie,
  CorporateInquiry,
  CorporateProduct,
  OrderRecord,
  Product,
  UserProfile,
} from '../types/store';
import { SafeImage, formatINR } from './BrandMark';

/* ---------------- SEARCH OVERLAY ---------------- */

interface SearchModalProps {
  open: boolean;
  query: string;
  onQueryChange: (val: string) => void;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onAddGoodieToCart: (goodie: BoxGoodie) => void;
  onAskCorporatePrice: (product: CorporateProduct) => void;
  onViewInCatalog: () => void;
  onViewIndividual: () => void;
  onViewCorporate: () => void;
}

export function SearchModal({
  open,
  query,
  onQueryChange,
  onClose,
  onAddToCart,
  onAddGoodieToCart,
  onAskCorporatePrice,
  onViewInCatalog,
  onViewIndividual,
  onViewCorporate,
}: SearchModalProps) {
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATALOG_PRODUCTS.slice(0, 4);
    return CATALOG_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.craftTag.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
    );
  }, [query]);

  const individualResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BOX_GOODIES.slice(0, 4);
    return BOX_GOODIES.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.origin.toLowerCase().includes(q)
    );
  }, [query]);

  const corporateResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CORPORATE_PRODUCTS.slice(0, 3);
    return CORPORATE_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.brandingMethod.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#18232E]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Search gift hampers"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#F9F7F2] rounded-2xl border border-[#E4DFD3] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 bg-[#FFFFFF] border-b border-[#E4DFD3]">
          <Search className="w-5 h-5 text-[#5E5B55] shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search Christmas hampers, welcome kits, chocolates, Darjeeling tea..."
            className="flex-1 bg-transparent text-sm sm:text-base text-[#2B2B2B] placeholder:text-[#5E5B55]/60 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5E5B55] hover:bg-[#EFECE3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2">
          <div className="flex items-center justify-between px-2 pb-1 text-xs text-[#5E5B55]">
            <span>{query.trim() ? `Matches (${results.length})` : 'Popular Hampers'}</span>
            {query.trim() && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewInCatalog();
                }}
                className="text-[#1E3A5F] font-medium hover:underline cursor-pointer"
              >
                Filter full collection
              </button>
            )}
          </div>

          {results.length === 0 && individualResults.length === 0 && corporateResults.length === 0 ? (
            <p className="text-sm text-[#5E5B55] text-center py-8">
              No hampers or individual products matched “{query}”. Try searching for tiramisu almonds, rose cashews, plum cake, wax melts, Contigo, or tea.
            </p>
          ) : (
            <>
              {results.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4DFD3] hover:border-[#1E3A5F]/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-12 rounded-lg overflow-hidden bg-[#EFECE3] shrink-0">
                      <SafeImage
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        fallbackTitle={product.name}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[#C86D51] font-medium">
                        {product.category} · {product.craftTag}
                      </p>
                      <p className="font-serif text-sm font-semibold text-[#2B2B2B] truncate">
                        {product.name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold text-[#1E3A5F] tabular-nums">
                      {formatINR(product.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(product);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              ))}

              {individualResults.length > 0 && (
                <div className="pt-3 space-y-2">
                  <div className="flex items-center justify-between px-2 text-xs text-[#5E5B55]">
                    <span>Individual Products ({individualResults.length})</span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onViewIndividual();
                      }}
                      className="text-[#1E3A5F] font-medium hover:underline cursor-pointer"
                    >
                      Browse all singles
                    </button>
                  </div>

                  {individualResults.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4DFD3] hover:border-[#1E3A5F]/40 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-12 rounded-lg overflow-hidden bg-[#EFECE3] shrink-0">
                          <SafeImage
                            src={item.image}
                            alt={item.name}
                            className={`w-full h-full object-cover ${item.imagePosition || 'object-center'}`}
                            fallbackTitle={item.name}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-[#C86D51] font-medium">
                            Single Item · {item.category}
                          </p>
                          <p className="font-serif text-sm font-semibold text-[#2B2B2B] truncate">
                            {item.name}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-semibold text-[#1E3A5F] tabular-nums">
                          {formatINR(item.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onAddGoodieToCart(item);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {corporateResults.length > 0 && (
                <div className="pt-3 space-y-2">
                  <div className="flex items-center justify-between px-2 text-xs text-[#5E5B55]">
                    <span>Corporate Merch & Swag ({corporateResults.length})</span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onViewCorporate();
                      }}
                      className="text-[#1E3A5F] font-medium hover:underline cursor-pointer"
                    >
                      Browse corporate catalog
                    </button>
                  </div>

                  {corporateResults.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4DFD3] hover:border-[#1E3A5F]/40 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-12 rounded-lg overflow-hidden bg-[#EFECE3] shrink-0">
                          <SafeImage
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            fallbackTitle={item.name}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-[#5F7A61] font-medium">
                            Corporate · {item.category} · MOQ {item.moq}
                          </p>
                          <p className="font-serif text-sm font-semibold text-[#2B2B2B] truncate">
                            {item.name}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onAskCorporatePrice(item);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          Ask for Price
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- PERSONAL TREE GROVE DRAWER ---------------- */

interface ImpactTrackerDrawerProps {
  open: boolean;
  onClose: () => void;
  completedTrees: number;
  bagTrees: number;
  ordersCount: number;
}

export function ImpactTrackerDrawer({
  open,
  onClose,
  completedTrees,
  bagTrees,
  ordersCount,
}: ImpactTrackerDrawerProps) {
  if (!open) return null;

  const totalTrees = completedTrees + bagTrees;
  const artisanHours = Math.max(2, totalTrees * 3);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#18232E]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Your Tree Grove"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#F9F7F2] h-full flex flex-col shadow-2xl border-l border-[#E4DFD3]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E4DFD3] bg-[#FFFFFF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-[#5F7A61]" />
            <h2 className="font-serif text-xl font-semibold text-[#1E3A5F]">
              Your Tree Grove
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tree grove tracker"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5E5B55] hover:bg-[#EFECE3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="p-6 rounded-2xl bg-[#1E3A5F] text-[#F9F7F2] space-y-4">
            <p className="text-xs text-[#B6CEB8] font-medium">
              Plant a Tree With Every Order · {ordersCount} Completed {ordersCount === 1 ? 'Order' : 'Orders'}
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-serif text-3xl font-semibold tabular-nums">
                  {totalTrees}
                </p>
                <p className="text-xs text-[#F9F7F2]/80 mt-0.5">
                  Native Trees Planted
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold tabular-nums">
                  {artisanHours} hrs
                </p>
                <p className="text-xs text-[#F9F7F2]/80 mt-0.5">
                  Artisan Craft Supported
                </p>
              </div>
            </div>
            <p className="text-xs text-[#F9F7F2]/75 pt-3 border-t border-[#F9F7F2]/15">
              Every hamper you send plants native saplings with rural nurseries in Uttarakhand and the Western Ghats.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <h3 className="font-serif text-lg font-semibold text-[#1E3A5F]">
              Your Grove Breakdown
            </h3>
            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E4DFD3] space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5E5B55]">Trees planted from past gifts</span>
                <span className="font-semibold text-[#2B2B2B] tabular-nums">
                  {completedTrees} trees
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#EFECE3]">
                <span className="text-[#5E5B55]">Included with your current bag</span>
                <span className="font-semibold text-[#5F7A61] tabular-nums">
                  +{bagTrees} {bagTrees === 1 ? 'tree' : 'trees'}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F2EFE7] border border-[#E4DFD3] space-y-1.5 text-xs text-[#5E5B55] leading-relaxed">
            <p className="font-semibold text-[#1E3A5F]">Your Digital Planting Certificate</p>
            <p>
              With every personal or corporate order, we email a shareable tree certificate showing the planting region and batch details—a thoughtful extra touch for every gift recipient.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- USER PROFILE & ORDERS DRAWER ---------------- */

interface ProfileDrawerProps {
  open: boolean;
  onClose: () => void;
  authUser: FirebaseUser | null;
  profile: UserProfile;
  onUpdateProfile: (next: UserProfile) => void;
  onOpenAuth: () => void;
  onSignOut: () => Promise<void>;
  onRefreshVerification: () => Promise<void>;
  orders: OrderRecord[];
  inquiries: CorporateInquiry[];
}

export function ProfileDrawer({
  open,
  onClose,
  authUser,
  profile,
  onUpdateProfile,
  onOpenAuth,
  onSignOut,
  onRefreshVerification,
  orders,
  inquiries,
}: ProfileDrawerProps) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [city, setCity] = useState(profile.city);
  const [savedNotice, setSavedNotice] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setCity(profile.city);
  }, [profile]);

  if (!open) return null;

  const providerId = authUser?.providerData?.[0]?.providerId;
  const providerLabel =
    providerId === 'google.com'
      ? 'Google (Gmail)'
      : providerId === 'apple.com'
      ? 'Apple ID'
      : 'Email ID';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name: name.trim() || profile.name,
      email: email.trim() || profile.email,
      city: city.trim() || profile.city,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleResendVerification = async () => {
    if (!authUser) return;
    try {
      await sendEmailVerification(authUser);
      setVerificationSent(true);
    } catch {
      // Ignore throttle errors cleanly
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#18232E]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="User profile and order history"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#F9F7F2] h-full flex flex-col shadow-2xl border-l border-[#E4DFD3]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E4DFD3] bg-[#FFFFFF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#1E3A5F]" />
            <h2 className="font-serif text-xl font-semibold text-[#1E3A5F]">
              Your Account
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account drawer"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5E5B55] hover:bg-[#EFECE3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-7">
          {/* Authentication Status Banner */}
          {authUser ? (
            <div className="p-4 rounded-xl bg-[#1E3A5F] text-[#F9F7F2] space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-[#B6CEB8] font-medium">
                    Signed in via {providerLabel}
                  </p>
                  <p className="font-serif text-base font-semibold truncate mt-0.5">
                    {authUser.displayName || profile.name || 'Valued Guest'}
                  </p>
                  <p className="text-xs text-[#F9F7F2]/80 truncate">
                    {authUser.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-3 py-1.5 rounded-lg bg-[#F9F7F2]/10 hover:bg-[#F9F7F2]/20 text-xs font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>

              {!authUser.emailVerified && (
                <div className="p-3 rounded-lg bg-[#C86D51]/20 border border-[#C86D51]/45 text-xs space-y-2">
                  <p className="text-[#F9F7F2] leading-relaxed">
                    Please verify your email address to enable cloud order &amp; inquiry sync across devices.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleResendVerification}
                      className="px-2.5 py-1.5 rounded bg-[#F9F7F2] text-[#1E3A5F] font-medium cursor-pointer"
                    >
                      {verificationSent ? 'Verification Sent' : 'Resend Link'}
                    </button>
                    <button
                      type="button"
                      onClick={onRefreshVerification}
                      className="px-2.5 py-1.5 rounded border border-[#F9F7F2]/40 text-[#F9F7F2] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <MailCheck className="w-3.5 h-3.5" />
                      I&apos;ve Verified
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-[#FFFFFF] border border-[#E4DFD3] space-y-3">
              <div>
                <h3 className="font-serif text-base font-semibold text-[#1E3A5F]">
                  Sign in to sync your gifting account
                </h3>
                <p className="text-xs text-[#5E5B55] mt-1 leading-relaxed">
                  Use your Email ID, Google (Gmail), or Apple account to save delivery details and track orders across devices.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="w-full py-2.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                Sign In with Email, Google, or Apple
              </button>
            </div>
          )}

          {/* Editable Profile Details */}
          <form onSubmit={handleSave} className="space-y-3.5 bg-[#FFFFFF] p-5 rounded-xl border border-[#E4DFD3]">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-semibold text-[#1E3A5F]">
                Gifting Profile
              </h3>
              <span className="text-[11px] text-[#5E5B55]">
                Member since {profile.memberSince}
              </span>
            </div>

            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-[#5E5B55] mb-1">
                Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="block text-xs font-medium text-[#5E5B55] mb-1">
                Email
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-city" className="block text-xs font-medium text-[#5E5B55] mb-1">
                Default Delivery City
              </label>
              <input
                id="prof-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {savedNotice ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Profile Saved
                </>
              ) : (
                'Save Preferences'
              )}
            </button>
          </form>

          {/* Past Orders */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-[#1E3A5F]">
                Order History
              </h3>
              <span className="text-xs text-[#5E5B55] tabular-nums">
                {orders.length} {orders.length === 1 ? 'order' : 'orders'}
              </span>
            </div>

            {orders.length === 0 ? (
              <p className="text-xs text-[#5E5B55] bg-[#FFFFFF] p-4 rounded-xl border border-[#E4DFD3]">
                Your completed gift orders will appear here with dispatch tracking details.
              </p>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E4DFD3] space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#1E3A5F] tabular-nums">
                        Order #{order.id}
                      </span>
                      <span className="text-[#5F7A61] font-medium inline-flex items-center gap-1">
                        <PackageCheck className="w-3.5 h-3.5" />
                        {order.status}
                      </span>
                    </div>
                    <p className="text-[#5E5B55]">
                      {order.items.length} {order.items.length === 1 ? 'item' : 'items'} · Delivered to {order.city}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-[#EFECE3]">
                      <span className="text-[#5F7A61] tabular-nums">
                        +{order.treesPlanted} {order.treesPlanted === 1 ? 'tree' : 'trees'} planted
                      </span>
                      <span className="font-semibold text-[#2B2B2B] tabular-nums">
                        {formatINR(order.total)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Corporate Inquiries */}
          {inquiries.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-serif text-lg font-semibold text-[#1E3A5F]">
                Corporate Inquiries
              </h3>
              <div className="space-y-2.5">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E4DFD3] space-y-1 text-xs"
                  >
                    <div className="flex justify-between">
                      <span className="font-semibold text-[#1E3A5F] tabular-nums">
                        {inq.id}
                      </span>
                      <span className="text-[#5E5B55]">{inq.quantity}</span>
                    </div>
                    <p className="font-medium text-[#2B2B2B]">{inq.company}</p>
                    <p className="text-[#5E5B55]">{inq.occasion}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
