import React, { useMemo, useState } from 'react';
import {
  Check,
  Minus,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Sprout,
  X,
} from 'lucide-react';
import { CATALOG_PRODUCTS } from '../data/catalog';
import {
  PriceTier,
  Product,
  ProductCategory,
  RecipientType,
} from '../types/store';
import { SafeImage, formatINR } from './BrandMark';

interface EcoMarketplaceProps {
  selectedCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  searchQuery: string;
  onClearSearch: () => void;
  onAddToCart: (product: Product, quantity?: number) => void;
}

const CATEGORIES: ProductCategory[] = [
  'All',
  'Festive & Celebrations',
  'Coffee, Tea & Gourmet',
  'Wellness & Signature',
  'Corporate & Executive',
];

const RECIPIENTS: RecipientType[] = [
  'All',
  'Employees',
  'Clients',
  'Leadership',
  'Friends & Family',
];

const PRICE_TIERS: Array<{ id: PriceTier; label: string }> = [
  { id: 'all', label: 'All Budgets' },
  { id: 'under-1500', label: 'Under ₹1,500' },
  { id: '1500-2500', label: '₹1,500 – ₹2,500' },
  { id: 'above-2500', label: 'Luxury ₹2,500+' },
];

const COLLECTION_CARDS: Array<{
  category: Exclude<ProductCategory, 'All'>;
  subtitle: string;
  count: number;
}> = [
  {
    category: 'Festive & Celebrations',
    subtitle: 'Diwali, Christmas, Secret Santa, New Year & milestones',
    count: CATALOG_PRODUCTS.filter((p) => p.category === 'Festive & Celebrations').length,
  },
  {
    category: 'Coffee, Tea & Gourmet',
    subtitle: 'Contigo mugs, French press coffee & estate teas',
    count: CATALOG_PRODUCTS.filter((p) => p.category === 'Coffee, Tea & Gourmet').length,
  },
  {
    category: 'Wellness & Signature',
    subtitle: 'Self-care spas, botanical aromas & collector chests',
    count: CATALOG_PRODUCTS.filter((p) => p.category === 'Wellness & Signature').length,
  },
  {
    category: 'Corporate & Executive',
    subtitle: 'Backpack welcome kits, Contigo tech boxes & weekender packs',
    count: CATALOG_PRODUCTS.filter((p) => p.category === 'Corporate & Executive').length,
  },
];

type SortOrder = 'featured' | 'price-asc' | 'price-desc';

export function EcoMarketplace({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onClearSearch,
  onAddToCart,
}: EcoMarketplaceProps) {
  const [recipientFilter, setRecipientFilter] = useState<RecipientType>('All');
  const [priceTier, setPriceTier] = useState<PriceTier>('all');
  const [sortBy, setSortBy] = useState<SortOrder>('featured');
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [modalQty, setModalQty] = useState(1);

  const visibleProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    let list = CATALOG_PRODUCTS.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesRecipient =
        recipientFilter === 'All' || p.recipients.includes(recipientFilter);
      const matchesPrice =
        priceTier === 'all' ||
        (priceTier === 'under-1500' && p.price < 1500) ||
        (priceTier === '1500-2500' && p.price >= 1500 && p.price <= 2500) ||
        (priceTier === 'above-2500' && p.price > 2500);
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.shortDescription.toLowerCase().includes(query) ||
        p.craftTag.toLowerCase().includes(query);
      return matchesCat && matchesRecipient && matchesPrice && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }

    return list;
  }, [selectedCategory, recipientFilter, priceTier, searchQuery, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    recipientFilter !== 'All' ||
    priceTier !== 'all' ||
    Boolean(searchQuery.trim());

  const handleResetFilters = () => {
    onSelectCategory('All');
    setRecipientFilter('All');
    setPriceTier('all');
    onClearSearch();
  };

  const handleQuickAdd = (product: Product) => {
    onAddToCart(product, 1);
    setAddedProductId(product.id);
    setTimeout(() => {
      setAddedProductId((current) => (current === product.id ? null : current));
    }, 1500);
  };

  const openModal = (product: Product) => {
    setActiveProduct(product);
    setModalQty(1);
  };

  return (
    <section
      id="marketplace"
      className="py-16 lg:py-24 bg-[#F9F7F2] border-b border-[#E4DFD3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#C86D51] mb-2">
              Signature Collections
              <span className="mx-2 text-[#2B2B2B]/30" aria-hidden="true">·</span>
              Shop by Occasion, Recipient & Budget
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E3A5F] tracking-tight text-balance">
              Ready-to-Ship Curated Hampers
            </h2>
            <p className="text-sm sm:text-base text-[#5E5B55] mt-2.5 leading-relaxed">
              Original keepsake boxes filled with artisanal coffee & teas, Contigo insulated drinkware, stoneware, and luxury treats—ready for every celebration.
            </p>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2.5 self-start md:self-end shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-[#5E5B55]" aria-hidden="true" />
            <label htmlFor="catalog-sort" className="sr-only">
              Sort hampers
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOrder)}
              className="px-3.5 py-2 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-xs font-medium text-[#2B2B2B] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Shop by Collection 4-Card Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-8">
          {COLLECTION_CARDS.map((card) => {
            const isSelected = selectedCategory === card.category;
            return (
              <button
                key={card.category}
                type="button"
                onClick={() =>
                  onSelectCategory(isSelected ? 'All' : card.category)
                }
                className={`text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#1E3A5F] border-[#1E3A5F] text-[#F9F7F2]'
                    : 'bg-[#FFFFFF] border-[#E4DFD3] text-[#2B2B2B] hover:border-[#1E3A5F]/50'
                }`}
              >
                <p
                  className={`text-[11px] tabular-nums ${
                    isSelected ? 'text-[#F9F7F2]/75' : 'text-[#C86D51] font-medium'
                  }`}
                >
                  {card.count} curated {card.count === 1 ? 'hamper' : 'hampers'}
                </p>
                <p className="font-serif text-base font-semibold mt-1 leading-snug">
                  {card.category}
                </p>
                <p
                  className={`text-xs mt-1 leading-snug ${
                    isSelected ? 'text-[#F9F7F2]/80' : 'text-[#5E5B55]'
                  }`}
                >
                  {card.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Loopify-Style Filter Bar: Recipient + Budget Tiers */}
        <div className="p-4 rounded-xl bg-[#F2EFE7] border border-[#E4DFD3] mb-8 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Recipient Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#5E5B55] mr-1">
                For:
              </span>
              {RECIPIENTS.map((rec) => {
                const active = recipientFilter === rec;
                return (
                  <button
                    key={rec}
                    type="button"
                    onClick={() => setRecipientFilter(rec)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#1E3A5F] text-[#F9F7F2]'
                        : 'bg-[#FFFFFF] text-[#2B2B2B] border border-[#E4DFD3] hover:border-[#1E3A5F]'
                    }`}
                  >
                    {rec === 'All' ? 'Everyone' : rec}
                  </button>
                );
              })}
            </div>

            {/* Budget Tier Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#5E5B55] mr-1">
                Budget:
              </span>
              {PRICE_TIERS.map((tier) => {
                const active = priceTier === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setPriceTier(tier.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#1E3A5F] text-[#F9F7F2]'
                        : 'bg-[#FFFFFF] text-[#2B2B2B] border border-[#E4DFD3] hover:border-[#1E3A5F]'
                    }`}
                  >
                    {tier.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Collection Tabs & Result Count */}
          <div className="pt-3 border-t border-[#E4DFD3] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'text-[#1E3A5F] bg-[#FFFFFF] border border-[#1E3A5F]/30'
                        : 'text-[#5E5B55] hover:text-[#1E3A5F]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 text-xs text-[#5E5B55]">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-[#1E3A5F] font-medium hover:underline cursor-pointer"
                >
                  Clear filters
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <span className="tabular-nums">
                Showing {visibleProducts.length} of {CATALOG_PRODUCTS.length}
              </span>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {visibleProducts.length === 0 ? (
          <div className="py-16 text-center bg-[#FFFFFF] rounded-2xl border border-[#E4DFD3] px-6">
            <p className="font-serif text-xl text-[#1E3A5F]">
              No hampers match this exact combination
            </p>
            <p className="text-sm text-[#5E5B55] mt-2">
              Reset your filters to explore all curated collections, or craft a custom box above.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#1E3A5F] text-[#F9F7F2] text-xs font-medium cursor-pointer"
            >
              Show All Hampers
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibleProducts.map((product) => {
              const isJustAdded = addedProductId === product.id;
              return (
                <article
                  key={product.id}
                  className="group bg-[#FFFFFF] rounded-xl border border-[#E4DFD3] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* 4:3 Uniform Studio Photography */}
                  <button
                    type="button"
                    onClick={() => openModal(product)}
                    className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE3] text-left cursor-pointer block"
                    aria-label={`Inspect ${product.name}`}
                  >
                    <SafeImage
                      src={product.image}
                      alt={product.name}
                      className={`w-full h-full object-cover ${product.imagePosition || 'object-center'} transition-transform duration-300 group-hover:scale-[1.03]`}
                      fallbackTitle={product.name}
                    />
                  </button>

                  {/* Consistent Field Order */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Clean Unboxed Metadata: Collection · Craft Tag */}
                      <div className="flex items-center gap-1.5 text-xs text-[#5E5B55] mb-1.5 flex-wrap">
                        <span>{product.category}</span>
                        <span className="text-[#2B2B2B]/30" aria-hidden="true">·</span>
                        <span className="text-[#C86D51] font-medium">
                          {product.craftTag}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openModal(product)}
                        className="text-left cursor-pointer group-hover:text-[#1E3A5F] transition-colors"
                      >
                        <h3 className="font-serif text-lg font-semibold text-[#2B2B2B] leading-snug">
                          {product.name}
                        </h3>
                      </button>

                      <p className="text-xs text-[#5E5B55] mt-2 leading-relaxed line-clamp-2">
                        {product.shortDescription}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#EFECE3] flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-semibold text-[#1E3A5F] tabular-nums">
                            {formatINR(product.price)}
                          </span>
                          {product.originalPrice && (
                            <span className="text-xs text-[#5E5B55] line-through tabular-nums">
                              {formatINR(product.originalPrice)}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#5F7A61] tabular-nums mt-0.5">
                          Plants {product.treesPlanted} {product.treesPlanted === 1 ? 'tree' : 'trees'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleQuickAdd(product)}
                        className={`px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                          isJustAdded
                            ? 'bg-[#5F7A61] text-[#F9F7F2]'
                            : 'bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2]'
                        }`}
                      >
                        {isJustAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Added
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            Quick Add
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Quick-View / Detail Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18232E]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-modal-title"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="bg-[#F9F7F2] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-[#E4DFD3] shadow-2xl grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-6 bg-[#EFECE3] min-h-[280px] md:min-h-full">
              <SafeImage
                src={activeProduct.image}
                alt={activeProduct.name}
                className={`w-full h-full object-cover ${activeProduct.imagePosition || 'object-center'}`}
                fallbackTitle={activeProduct.name}
              />
            </div>

            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between relative">
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                aria-label="Close hamper details"
                className="absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center text-[#5E5B55] hover:bg-[#EFECE3] hover:text-[#2B2B2B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-4 pr-6">
                <div className="flex items-center gap-1.5 text-xs text-[#5E5B55]">
                  <span>{activeProduct.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#C86D51] font-medium">
                    {activeProduct.craftTag}
                  </span>
                </div>

                <h3
                  id="pdp-modal-title"
                  className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E3A5F] leading-tight"
                >
                  {activeProduct.name}
                </h3>

                <div className="flex items-baseline gap-2.5">
                  <span className="font-serif text-2xl font-semibold text-[#2B2B2B] tabular-nums">
                    {formatINR(activeProduct.price)}
                  </span>
                  {activeProduct.originalPrice && (
                    <span className="text-sm text-[#5E5B55] line-through tabular-nums">
                      {formatINR(activeProduct.originalPrice)}
                    </span>
                  )}
                  <span className="text-xs text-[#5E5B55]">Incl. of all taxes</span>
                </div>

                <p className="text-sm text-[#5E5B55] leading-relaxed">
                  {activeProduct.fullDescription}
                </p>

                {activeProduct.contents && activeProduct.contents.length > 0 && (
                  <div className="pt-3 border-t border-[#E4DFD3]">
                    <p className="text-xs font-semibold text-[#2B2B2B] mb-2">
                      Inside This Box
                    </p>
                    <ul className="space-y-1 text-xs text-[#5E5B55]">
                      {activeProduct.contents.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="text-[#C86D51] mt-0.5">—</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-3 border-t border-[#E4DFD3] grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[#5E5B55]">Crafted In</p>
                    <p className="font-medium text-[#2B2B2B] mt-0.5">
                      {activeProduct.artisanOrigin}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#5E5B55]">Tree Planting Gift</p>
                    <p className="font-medium text-[#5F7A61] mt-0.5 tabular-nums inline-flex items-center gap-1">
                      <Sprout className="w-3.5 h-3.5" />
                      {activeProduct.treesPlanted} Native {activeProduct.treesPlanted === 1 ? 'Tree' : 'Trees'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Contiguous Purchase Module */}
              <div className="mt-6 pt-5 border-t border-[#E4DFD3] flex items-center gap-3">
                <div className="inline-flex items-center border border-[#E4DFD3] bg-[#FFFFFF] rounded-lg h-11 px-1">
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 flex items-center justify-center text-[#2B2B2B] hover:bg-[#EFECE3] rounded cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums">
                    {modalQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-8 h-8 flex items-center justify-center text-[#2B2B2B] hover:bg-[#EFECE3] rounded cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(activeProduct, modalQty);
                    setActiveProduct(null);
                  }}
                  className="flex-1 h-11 px-5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag · {formatINR(activeProduct.price * modalQty)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
