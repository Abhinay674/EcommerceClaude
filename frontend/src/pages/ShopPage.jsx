import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { getProducts } from '../api/products';
import ProductCard from '../components/ui/ProductCard';

const CATEGORIES = ['all', 'shoes', 'shirts', 'watches', 'pants'];
const SORT_OPTIONS = [
  { value: '', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Best Rated' },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || '';
  const search = searchParams.get('search') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const fetchProducts = useCallback(() => {
    setLoading(true);
    const params = {};
    if (category && category !== 'all') params.category = category;
    if (sort) params.sort = sort;
    if (search) params.search = search;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;

    getProducts(params)
      .then((res) => {
        setProducts(res.data.products);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [category, sort, search, minPrice, maxPrice]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const update = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val);
    else p.delete(key);
    setSearchParams(p);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-black text-white mb-2">
          {search ? `Results for "${search}"` : category !== 'all' ? category.charAt(0).toUpperCase() + category.slice(1) : 'All Products'}
        </h1>
        <p className="text-white/50">
          {loading ? 'Loading...' : `${products.length} products found`}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Filters */}
        <aside className={`lg:w-56 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="card p-5 space-y-6 sticky top-24">
            <div>
              <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Category</h3>
              <div className="space-y-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => update('category', cat === 'all' ? '' : cat)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm capitalize transition-colors ${
                      (category === cat) || (cat === 'all' && !category)
                        ? 'bg-primary-500 text-white font-medium'
                        : 'text-white/60 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Price Range</h3>
              <div className="space-y-2">
                <input
                  type="number"
                  placeholder="Min $"
                  value={minPrice}
                  onChange={(e) => update('minPrice', e.target.value)}
                  className="input text-sm w-full"
                />
                <input
                  type="number"
                  placeholder="Max $"
                  value={maxPrice}
                  onChange={(e) => update('maxPrice', e.target.value)}
                  className="input text-sm w-full"
                />
              </div>
            </div>

            {(search || minPrice || maxPrice) && (
              <button
                onClick={() => setSearchParams({})}
                className="flex items-center gap-2 text-sm text-primary-500 hover:text-primary-400"
              >
                <X size={14} /> Clear all filters
              </button>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-5 gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden btn-secondary py-2 px-4 text-sm flex items-center gap-2"
            >
              <SlidersHorizontal size={16} /> Filters
            </button>

            <div className="flex items-center gap-2 ml-auto">
              <span className="text-white/50 text-sm hidden sm:block">Sort by:</span>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => update('sort', e.target.value)}
                  className="input text-sm py-2 pr-8 appearance-none cursor-pointer"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value} className="bg-gray-900">
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card aspect-[3/4] animate-pulse bg-white/5" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-5xl mb-4">🔍</p>
              <h3 className="text-white text-xl font-semibold mb-2">No products found</h3>
              <p className="text-white/50">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
