'use client';

import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Category, Product } from '@/types';
import { ProductCard } from './ProductCard';
import {
  cn,
  COLOR_SWATCH_MAP,
  getDiscountPercent,
  getEffectivePrice,
} from '@/lib/format';

interface ShopCatalogProps {
  initialProducts: Product[];
  categories: Category[];
  availableSizes: string[];
  availableColors: string[];
}

export function ShopCatalog({
  initialProducts,
  categories,
  availableSizes,
  availableColors,
}: ShopCatalogProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'all'
  );
  const [selectedSize, setSelectedSize] = useState(searchParams.get('size') || 'all');
  const [selectedColor, setSelectedColor] = useState(searchParams.get('color') || 'all');
  const [maxPrice, setMaxPrice] = useState<number>(
    Number(searchParams.get('maxPrice')) || 60000
  );
  const [onlyNew, setOnlyNew] = useState(searchParams.get('newArrival') === 'true');
  const [onlyBest, setOnlyBest] = useState(searchParams.get('bestSeller') === 'true');
  const [sort, setSort] = useState<string>(searchParams.get('sort') || 'featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    let list = [...initialProducts];

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.fabricDetails.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== 'all') {
      if (selectedCategory === 'western-wear') {
        const western = new Set([
          'western-wear',
          'tops',
          'co-ord-sets',
        ]);
        list = list.filter((p) => western.has(p.categorySlug));
      } else {
        list = list.filter((p) => p.categorySlug === selectedCategory);
      }
    }

    if (onlyNew) list = list.filter((p) => p.isNewArrival);
    if (onlyBest) list = list.filter((p) => p.isBestSeller);

    if (selectedSize !== 'all') {
      list = list.filter((p) => p.sizes.includes(selectedSize));
    }
    if (selectedColor !== 'all') {
      list = list.filter((p) => p.colors.includes(selectedColor));
    }

    list = list.filter(
      (p) => getEffectivePrice(p.priceInr, p.discountPriceInr) <= maxPrice
    );

    switch (sort) {
      case 'price_asc':
        list.sort(
          (a, b) =>
            getEffectivePrice(a.priceInr, a.discountPriceInr) -
            getEffectivePrice(b.priceInr, b.discountPriceInr)
        );
        break;
      case 'price_desc':
        list.sort(
          (a, b) =>
            getEffectivePrice(b.priceInr, b.discountPriceInr) -
            getEffectivePrice(a.priceInr, a.discountPriceInr)
        );
        break;
      case 'newest':
        list.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
        break;
      case 'discount':
        list.sort(
          (a, b) =>
            getDiscountPercent(b.priceInr, b.discountPriceInr) -
            getDiscountPercent(a.priceInr, a.discountPriceInr)
        );
        break;
      default:
        list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return list;
  }, [
    initialProducts,
    search,
    selectedCategory,
    selectedSize,
    selectedColor,
    maxPrice,
    onlyNew,
    onlyBest,
    sort,
  ]);

  function resetAllFilters() {
    setSearch('');
    setSelectedCategory('all');
    setSelectedSize('all');
    setSelectedColor('all');
    setMaxPrice(60000);
    setOnlyNew(false);
    setOnlyBest(false);
    setSort('featured');
    router.replace('/shop');
  }

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedSize !== 'all' ? 1 : 0) +
    (selectedColor !== 'all' ? 1 : 0) +
    (onlyNew ? 1 : 0) +
    (onlyBest ? 1 : 0) +
    (maxPrice < 60000 ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const filterPanel = (
    <div className="space-y-8">
      {/* Search */}
      <div>
        <h3 className="text-[11px] font-medium uppercase tracking-luxury text-emerald-deep mb-3">
          Search
        </h3>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, fabric, SKU..."
            className="luxury-input pl-9"
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-[11px] font-medium uppercase tracking-luxury text-emerald-deep mb-3">
          Categories
        </h3>
        <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={cn(
              'block w-full rounded-sm px-2.5 py-1.5 text-left text-xs transition-colors',
              selectedCategory === 'all'
                ? 'bg-emerald-brand text-ivory font-medium'
                : 'text-ink/75 hover:bg-cream hover:text-emerald-deep'
            )}
          >
            All Collections ({initialProducts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={cn(
                'block w-full rounded-sm px-2.5 py-1.5 text-left text-xs transition-colors',
                selectedCategory === cat.slug
                  ? 'bg-emerald-brand text-ivory font-medium'
                  : 'text-ink/75 hover:bg-cream hover:text-emerald-deep'
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Highlights */}
      <div className="space-y-2">
        <h3 className="text-[11px] font-medium uppercase tracking-luxury text-emerald-deep mb-2">
          Curations
        </h3>
        <label className="flex items-center gap-2 text-xs text-ink/80 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyNew}
            onChange={(e) => setOnlyNew(e.target.checked)}
            className="accent-emerald-brand"
          />
          New Arrivals
        </label>
        <label className="flex items-center gap-2 text-xs text-ink/80 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyBest}
            onChange={(e) => setOnlyBest(e.target.checked)}
            className="accent-emerald-brand"
          />
          Best Sellers
        </label>
      </div>

      {/* Price */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-[11px] font-medium uppercase tracking-luxury text-emerald-deep">
            Max Price
          </h3>
          <span className="text-xs font-medium text-emerald-brand">
            ₹{maxPrice.toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={2000}
          max={60000}
          step={1000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-emerald-brand"
        />
        <div className="flex justify-between text-[10px] text-ink/50 mt-1">
          <span>₹2,000</span>
          <span>₹60,000</span>
        </div>
      </div>

      {/* Size */}
      <div>
        <h3 className="text-[11px] font-medium uppercase tracking-luxury text-emerald-deep mb-3">
          Size
        </h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSize('all')}
            className={cn(
              'rounded-sm border px-2.5 py-1 text-[11px] transition-colors',
              selectedSize === 'all'
                ? 'border-emerald-brand bg-emerald-brand text-ivory'
                : 'border-emerald-brand/15 bg-white text-ink/75 hover:border-gold'
            )}
          >
            All
          </button>
          {availableSizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSelectedSize(s)}
              className={cn(
                'rounded-sm border px-2.5 py-1 text-[11px] transition-colors',
                selectedSize === s
                  ? 'border-emerald-brand bg-emerald-brand text-ivory'
                  : 'border-emerald-brand/15 bg-white text-ink/75 hover:border-gold'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Colour */}
      <div>
        <h3 className="text-[11px] font-medium uppercase tracking-luxury text-emerald-deep mb-3">
          Colour
        </h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedColor('all')}
            className={cn(
              'rounded-sm border px-2.5 py-1 text-[11px] transition-colors',
              selectedColor === 'all'
                ? 'border-emerald-brand bg-emerald-brand text-ivory'
                : 'border-emerald-brand/15 bg-white text-ink/75 hover:border-gold'
            )}
          >
            All
          </button>
          {availableColors.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedColor(c)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] transition-colors',
                selectedColor === c
                  ? 'border-emerald-brand bg-emerald-soft text-emerald-deep font-medium'
                  : 'border-emerald-brand/15 bg-white text-ink/75 hover:border-gold'
              )}
            >
              <span
                className="h-2.5 w-2.5 rounded-full border border-ink/20"
                style={{ backgroundColor: COLOR_SWATCH_MAP[c] || '#064E3B' }}
              />
              {c}
            </button>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="btn-luxury-outline w-full py-2 text-[10px]"
        >
          Clear All Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/25 pb-6 mb-10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-sm border border-emerald-brand/25 bg-white px-4 py-2 text-xs uppercase tracking-editorial text-emerald-deep lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </button>
          <p className="text-xs text-ink/70">
            Showing{' '}
            <span className="font-medium text-emerald-deep">
              {filteredProducts.length}
            </span>{' '}
            {filteredProducts.length === 1 ? 'creation' : 'creations'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="sort-select" className="text-[11px] uppercase tracking-editorial text-ink/60 hidden sm:inline">
            Sort by
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-sm border border-emerald-brand/20 bg-white px-3 py-2 text-xs text-emerald-deep focus:border-gold focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="newest">New Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount">Highest Discount</option>
          </select>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-36 rounded-sm border border-gold/20 bg-white p-6 shadow-card">
            {filterPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="rounded-sm border border-gold/25 bg-white p-14 text-center">
              <p className="font-serif text-3xl text-emerald-deep">
                No pieces match your selection
              </p>
              <p className="mt-2 text-sm text-ink/65">
                Try adjusting your price range, size, or category filters to explore our full catalog.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="btn-luxury-emerald mt-6"
              >
                Show All Creations
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-emerald-deep/65 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside className="relative flex h-full w-full max-w-xs flex-col bg-ivory shadow-2xl border-r border-gold/30">
            <div className="flex items-center justify-between bg-emerald-deep px-5 py-4 text-ivory">
              <span className="font-serif text-xl">Refine Collection</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="text-gold-champagne"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filterPanel}</div>
            <div className="border-t border-gold/20 p-4 bg-cream">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-luxury-emerald w-full"
              >
                View {filteredProducts.length} Results
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
