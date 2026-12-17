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
import { BOX_GOODIES } from '../data/catalog';
import { BoxGoodie, GoodieCategory } from '../types/store';
import { SafeImage, formatINR } from './BrandMark';

interface IndividualProductsProps {
  searchQuery: string;
  onClearSearch: () => void;
  onAddToCart: (goodie: BoxGoodie, quantity?: number) => void;
  onBuildCustomBox: () => void;
}

const GOODIE_CATEGORIES: GoodieCategory[] = [
  'All',
  'Gourmet & Tea',
  'Home & Decor',
  'Desk & Lifestyle',
  'Bath & Aroma',
];

type SortOrder = 'featured' | 'price-asc' | 'price-desc';

export function IndividualProducts({
  searchQuery,
  onClearSearch,
  onAddToCart,
  onBuildCustomBox,
}: IndividualProductsProps) {
  const [selectedCategory, setSelectedCategory] = useState<GoodieCategory>('All');
  const [sortBy, setSortBy] = useState<SortOrder>('featured');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [activeItem, setActiveItem] = useState<BoxGoodie | null>(null);
  const [modalQty, setModalQty] = useState(1);

  const visibleItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    let list = BOX_GOODIES.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.origin.toLowerCase().includes(query);
      return matchesCat && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }

    return list;
  }, [selectedCategory, searchQuery, sortBy]);

  const handleQuickAdd = (item: BoxGoodie) => {
    onAddToCart(item, 1);
    setAddedId(item.id);
    setTimeout(() => {
      setAddedId((curr) => (curr === item.id ? null : curr));
    }, 1500);
  };

  const openModal = (item: BoxGoodie) => {
    setActiveItem(item);
    setModalQty(1);
  };

  const hasActiveFilters =
    selectedCategory !== 'All' || Boolean(searchQuery.trim());

  return (
    <section
      id="individual-products"
      className="py-16 lg:py-24 bg-[#F2EFE7] border-b border-[#E4DFD3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#C86D51] mb-2">
              À La Carte Store
              <span className="mx-2 text-[#2B2B2B]/30" aria-hidden="true">·</span>
              Order Standalone Items Directly
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E3A5F] tracking-tight text-balance">
              Shop Individual Products
            </h2>
            <p className="text-sm sm:text-base text-[#5E5B55] mt-2.5 leading-relaxed">
              Add standalone jars of tiramisu almonds, rose cashews, plum cakes, artisanal chocolates, hot chocolate bombs, scented wax melts, Arabica coffee beans, Darjeeling tea, and Contigo drinkware straight to your bag—or{' '}
              <button
                type="button"
                onClick={onBuildCustomBox}
                className="text-[#1E3A5F] font-medium underline underline-offset-2 hover:text-[#C86D51] transition-colors cursor-pointer"
              >
                bundle them inside a custom box
              </button>
              .
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-end shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-[#5E5B55]" aria-hidden="true" />
            <label htmlFor="individual-sort" className="sr-only">
              Sort individual products
            </label>
            <select
              id="individual-sort"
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

        {/* Category Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-[#E4DFD3]">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F9F7F2] border border-[#E4DFD3] rounded-lg">
            {GOODIE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1E3A5F] text-[#F9F7F2]'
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
                onClick={() => {
                  setSelectedCategory('All');
                  onClearSearch();
                }}
                className="inline-flex items-center gap-1 text-[#1E3A5F] font-medium hover:underline cursor-pointer"
              >
                Clear filters
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <span className="tabular-nums">
              Showing {visibleItems.length} of {BOX_GOODIES.length} items
            </span>
          </div>
        </div>

        {/* Individual Products Grid */}
        {visibleItems.length === 0 ? (
          <div className="py-14 text-center bg-[#FFFFFF] rounded-2xl border border-[#E4DFD3] px-6">
            <p className="font-serif text-xl text-[#1E3A5F]">
              No individual items match your current filter
            </p>
            <p className="text-sm text-[#5E5B55] mt-2">
              Reset filters to browse all gourmet jars, chocolates, teas, coffees, candles &amp; drinkware.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                onClearSearch();
              }}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#1E3A5F] text-[#F9F7F2] text-xs font-medium cursor-pointer"
            >
              Show All Individual Items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleItems.map((item) => {
              const isJustAdded = addedId === item.id;
              return (
                <article
                  key={item.id}
                  className="group bg-[#FFFFFF] rounded-xl border border-[#E4DFD3] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => openModal(item)}
                    className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE3] text-left cursor-pointer block"
                    aria-label={`Inspect ${item.name}`}
                  >
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      className={`w-full h-full object-cover ${item.imagePosition || 'object-center'} transition-transform duration-300 group-hover:scale-[1.03]`}
                      fallbackTitle={item.name}
                    />
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#5E5B55] mb-1 truncate">
                        <span>{item.category}</span>
                        <span className="text-[#2B2B2B]/30" aria-hidden="true">·</span>
                        <span className="text-[#C86D51] font-medium truncate">
                          {item.craftTag}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openModal(item)}
                        className="text-left cursor-pointer group-hover:text-[#1E3A5F] transition-colors"
                      >
                        <h3 className="font-serif text-base font-semibold text-[#2B2B2B] leading-snug">
                          {item.name}
                        </h3>
                      </button>

                      <p className="text-xs text-[#5E5B55] mt-1.5 leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-[#EFECE3] flex items-center justify-between gap-2.5">
                      <div>
                        <span className="text-base font-semibold text-[#1E3A5F] tabular-nums block">
                          {formatINR(item.price)}
                        </span>
                        <span className="text-[11px] text-[#5F7A61] block mt-0.5">
                          Plants 1 tree
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleQuickAdd(item)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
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
                            Add to Bag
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

      {/* Individual Product Detail Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18232E]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ind-modal-title"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="bg-[#F9F7F2] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-[#E4DFD3] shadow-2xl grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-6 bg-[#EFECE3] min-h-[260px] md:min-h-full">
              <SafeImage
                src={activeItem.image}
                alt={activeItem.name}
                className={`w-full h-full object-cover ${activeItem.imagePosition || 'object-center'}`}
                fallbackTitle={activeItem.name}
              />
            </div>

            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between relative">
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close item details"
                className="absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center text-[#5E5B55] hover:bg-[#EFECE3] hover:text-[#2B2B2B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-4 pr-6">
                <div className="flex items-center gap-1.5 text-xs text-[#5E5B55]">
                  <span>{activeItem.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#C86D51] font-medium">
                    {activeItem.craftTag}
                  </span>
                </div>

                <h3
                  id="ind-modal-title"
                  className="font-serif text-2xl font-semibold text-[#1E3A5F] leading-tight"
                >
                  {activeItem.name}
                </h3>

                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-2xl font-semibold text-[#2B2B2B] tabular-nums">
                    {formatINR(activeItem.price)}
                  </span>
                  <span className="text-xs text-[#5E5B55]">Incl. of all taxes</span>
                </div>

                <p className="text-sm text-[#5E5B55] leading-relaxed">
                  {activeItem.description}
                </p>

                <div className="pt-3 border-t border-[#E4DFD3] grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[#5E5B55]">Sourced From</p>
                    <p className="font-medium text-[#2B2B2B] mt-0.5">
                      {activeItem.origin}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#5E5B55]">Tree Planting Gift</p>
                    <p className="font-medium text-[#5F7A61] mt-0.5 inline-flex items-center gap-1">
                      <Sprout className="w-3.5 h-3.5" />
                      1 Native Tree
                    </p>
                  </div>
                </div>
              </div>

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
                    onAddToCart(activeItem, modalQty);
                    setActiveItem(null);
                  }}
                  className="flex-1 h-11 px-5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag · {formatINR(activeItem.price * modalQty)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
