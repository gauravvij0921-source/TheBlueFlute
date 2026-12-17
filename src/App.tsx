/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { BoxBuilder } from './components/BoxBuilder';
import { EcoMarketplace } from './components/EcoMarketplace';
import { IndividualProducts } from './components/IndividualProducts';
import { ImpactSection } from './components/ImpactSection';
import {
  BulkConciergeSection,
  CorporateGifting,
} from './components/CorporateGifting';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import {
  ImpactTrackerDrawer,
  ProfileDrawer,
  SearchModal,
} from './components/UtilityDrawers';
import {
  BoxGoodie,
  CartItem,
  CorporateInquiry,
  CustomHamperDetails,
  OrderRecord,
  Product,
  ProductCategory,
  UserProfile,
} from './types/store';

const STORAGE_KEYS = {
  cart: 'tbf_cart_v2',
  orders: 'tbf_orders_v2',
  inquiries: 'tbf_inquiries_v2',
  profile: 'tbf_profile_v1',
};

const DEFAULT_PROFILE: UserProfile = {
  name: 'Aarav Mehta',
  email: 'aarav.mehta@example.in',
  city: 'Bengaluru',
  memberSince: '2025',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage(STORAGE_KEYS.orders, [])
  );
  const [inquiries, setInquiries] = useState<CorporateInquiry[]>(() =>
    readStorage(STORAGE_KEYS.inquiries, [])
  );
  const [profile, setProfile] = useState<UserProfile>(() =>
    readStorage(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [corporateShortlistIds, setCorporateShortlistIds] = useState<string[]>([
    'corp-carryx-backpack',
    'corp-magsafe-powerbank',
  ]);

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [impactOpen, setImpactOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore quota errors in private browsing
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries));
    } catch {
      // Ignore quota errors
    }
  }, [inquiries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore quota errors
    }
  }, [profile]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartOpen(false);
        setSearchOpen(false);
        setImpactOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const bagTrees = useMemo(
    () => cart.reduce((sum, item) => sum + item.treesPlanted * item.quantity, 0),
    [cart]
  );

  const completedTrees = useMemo(
    () => 2 + orders.reduce((sum, ord) => sum + ord.treesPlanted, 0),
    [orders]
  );

  const handleAddProductToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          type: 'product',
          name: product.name,
          subtitle: `${product.category} · ${product.craftTag}`,
          price: product.price,
          quantity,
          image: product.image,
          imagePosition: product.imagePosition,
          treesPlanted: product.treesPlanted,
        },
      ];
    });
    showToast(`Added "${product.name}" to your gift bag`);
  };

  const handleAddGoodieToCart = (goodie: BoxGoodie, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === goodie.id);
      if (existing) {
        return prev.map((i) =>
          i.id === goodie.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          id: goodie.id,
          type: 'product',
          name: goodie.name,
          subtitle: `${goodie.category} · ${goodie.origin}`,
          price: goodie.price,
          quantity,
          image: goodie.image,
          imagePosition: goodie.imagePosition,
          treesPlanted: 1,
        },
      ];
    });
    showToast(`Added "${goodie.name}" to your gift bag`);
  };

  const handleAddCustomHamper = (
    details: CustomHamperDetails,
    totalPrice: number
  ) => {
    const itemCount = details.goodies.reduce((sum, g) => sum + g.quantity, 0);
    const customItem: CartItem = {
      id: `custom-${Date.now()}`,
      type: 'custom-hamper',
      name: `Custom ${details.box.name}`,
      subtitle: `${itemCount} curated ${itemCount === 1 ? 'gift' : 'gifts'} · ${details.card.name}`,
      price: totalPrice,
      quantity: 1,
      image: details.box.image,
      imagePosition: details.box.imagePosition,
      treesPlanted: 1,
      customHamper: details,
    };

    setCart((prev) => [customItem, ...prev]);
    setCartOpen(true);
  };

  const handleUpdateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePlaceOrder = (
    orderInput: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>
  ): OrderRecord => {
    const newOrder: OrderRecord = {
      ...orderInput,
      id: `TBF-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      status: 'Preparing Shipment',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  const handleCorporateInquiry = (
    input: Omit<CorporateInquiry, 'id' | 'submittedAt'>
  ): CorporateInquiry => {
    const record: CorporateInquiry = {
      ...input,
      id: `TBF-CORP-${Math.floor(1000 + Math.random() * 9000)}`,
      submittedAt: new Date().toISOString(),
    };
    setInquiries((prev) => [record, ...prev]);
    return record;
  };

  const handleToggleCorporateShortlist = (id: string) => {
    setCorporateShortlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAskCorporatePrice = (id: string) => {
    setCorporateShortlistIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] text-[#2B2B2B] flex flex-col">
      <Header
        cartCount={cartCount}
        userTreesPlanted={completedTrees + bagTrees}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenImpact={() => setImpactOpen(true)}
        onOpenProfile={() => setProfileOpen(true)}
        onNavigateCategory={(category) => setSelectedCategory(category)}
      />

      <main className="flex-1">
        <Hero
          onBuildHamper={() => scrollToSection('build-your-box')}
          onExploreGifts={() => {
            setSelectedCategory('All');
            scrollToSection('marketplace');
          }}
          onShopFestiveBasket={() => {
            setSelectedCategory('Festive & Celebrations');
            scrollToSection('marketplace');
          }}
        />

        <BoxBuilder onAddCustomHamper={handleAddCustomHamper} />

        <BulkConciergeSection
          shortlistedIds={corporateShortlistIds}
          onToggleShortlist={handleToggleCorporateShortlist}
          onSubmitInquiry={handleCorporateInquiry}
        />

        <EcoMarketplace
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          onAddToCart={handleAddProductToCart}
        />

        <IndividualProducts
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          onAddToCart={handleAddGoodieToCart}
          onBuildCustomBox={() => scrollToSection('build-your-box')}
        />

        <ImpactSection />

        <CorporateGifting
          shortlistedIds={corporateShortlistIds}
          onToggleShortlist={handleToggleCorporateShortlist}
          onAskForPrice={handleAskCorporatePrice}
        />
      </main>

      <Footer onNavigateCategory={(cat) => setSelectedCategory(cat)} />

      {/* Slide-out Gift Bag & Checkout */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        userProfile={profile}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        onGoToBuilder={() => scrollToSection('build-your-box')}
      />

      {/* Search Overlay */}
      <SearchModal
        open={searchOpen}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onClose={() => setSearchOpen(false)}
        onAddToCart={(product) => handleAddProductToCart(product, 1)}
        onAddGoodieToCart={(goodie) => handleAddGoodieToCart(goodie, 1)}
        onAskCorporatePrice={(item) => {
          handleAskCorporatePrice(item.id);
          scrollToSection('corporate-quote-form');
        }}
        onViewInCatalog={() => scrollToSection('marketplace')}
        onViewIndividual={() => scrollToSection('individual-products')}
        onViewCorporate={() => scrollToSection('corporate-gifting')}
      />

      {/* Personal Tree Grove Drawer */}
      <ImpactTrackerDrawer
        open={impactOpen}
        onClose={() => setImpactOpen(false)}
        completedTrees={completedTrees}
        bagTrees={bagTrees}
        ordersCount={orders.length}
      />

      {/* Account & Order History Drawer */}
      <ProfileDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
        onUpdateProfile={setProfile}
        orders={orders}
        inquiries={inquiries}
      />

      {/* Subtle Add-to-Bag Confirmation Toast */}
      {toastMessage && !cartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 max-w-sm bg-[#1E3A5F] text-[#F9F7F2] px-4 py-3 rounded-xl shadow-lg border border-[#F9F7F2]/15 flex items-center gap-3 text-xs sm:text-sm"
        >
          <Check className="w-4 h-4 text-[#B6CEB8] shrink-0" />
          <span className="truncate">{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setCartOpen(true);
            }}
            className="ml-1 inline-flex items-center gap-1 font-semibold underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            View Bag
          </button>
        </div>
      )}
    </div>
  );
}
