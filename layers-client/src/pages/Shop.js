import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchCategories } from '../store/slices/productSlice';
import ProductCard from '../components/ProductCard';
import { motion } from 'framer-motion';
import { Filter, ChevronDown, Check } from 'lucide-react';
import { cn } from '../utils/cn';

const Shop = () => {
  const dispatch = useDispatch();
  const { products, categories, loading, pagination } = useSelector((state) => state.product);
  const [filters, setFilters] = useState({
    categoryId: null,
    minPrice: '',
    maxPrice: '',
    sortBy: 'createdAt',
    sortDir: 'DESC',
    page: 0,
  });

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    const params = {
      page: filters.page,
      size: 12,
      sortBy: filters.sortBy,
      sortDir: filters.sortDir,
      ...(filters.categoryId && { categoryId: filters.categoryId }),
      ...(filters.minPrice && { minPrice: parseFloat(filters.minPrice) }),
      ...(filters.maxPrice && { maxPrice: parseFloat(filters.maxPrice) }),
    };
    dispatch(fetchProducts(params));
  }, [dispatch, filters]);

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value, page: 0 });
  };

  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-end mb-10 pb-6 border-b-2 border-primary/20"
        >
          <div>
            <h1 className="text-4xl font-black text-gradient mb-2 font-display">THE COLLECTION</h1>
            <p className="text-text-secondary font-medium">Discover our latest arrivals and timeless essentials.</p>
          </div>

          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <button
              className="md:hidden flex items-center gap-2 px-4 py-2 border rounded-lg bg-white"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            >
              <Filter size={16} /> Filters
            </button>

            <div className="relative group">
              <select
                className="appearance-none glass border-2 border-primary/30 rounded-xl px-4 py-3 pr-10 text-sm font-black text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                value={`${filters.sortBy}-${filters.sortDir}`}
                onChange={(e) => {
                  const [sortBy, sortDir] = e.target.value.split('-');
                  handleFilterChange('sortBy', sortBy);
                  handleFilterChange('sortDir', sortDir);
                }}
              >
                <option value="createdAt-DESC">Newest First</option>
                <option value="basePrice-ASC">Price: Low to High</option>
                <option value="basePrice-DESC">Price: High to Low</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none w-4 h-4" />
            </div>
          </div>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-12">
          {/* Filters Sidebar */}
          <div className={cn(
            "w-full md:w-64 flex-shrink-0 space-y-8",
            mobileFiltersOpen ? "block" : "hidden md:block" // Toggle on mobile
          )}>
            {/* Categories */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-4 text-text-primary">Categories</h3>
              <div className="space-y-2">
                <button
                  onClick={() => handleFilterChange('categoryId', null)}
                  className={cn(
                    "block w-full text-left px-3 py-2 rounded-xl transition-all duration-300 text-sm font-bold",
                    !filters.categoryId ? "bg-gradient-primary text-white shadow-glow" : "text-primary hover:bg-primary/10 hover:scale-105"
                  )}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.categoryId}
                    onClick={() => handleFilterChange('categoryId', cat.categoryId)}
                    className={cn(
                      "block w-full text-left px-3 py-2 rounded-xl transition-all duration-300 text-sm font-bold",
                      filters.categoryId == cat.categoryId ? "bg-gradient-primary text-white shadow-glow" : "text-primary hover:bg-primary/10 hover:scale-105"
                    )}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-4 text-text-primary">Price Range</h3>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary-royal"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary-royal"
                />
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <div key={i} className="animate-pulse bg-gray-100 rounded-2xl aspect-[3/4]"></div>
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-x-6 gap-y-10 mb-12">
                  {products && products.length > 0 ? (
                    products.map((product) => (
                      <ProductCard key={product.productId} product={product} />
                    ))
                  ) : (
                    <div className="col-span-full py-20 text-center">
                      <h3 className="text-xl font-bold text-text-secondary">No products found</h3>
                      <p className="text-text-muted mt-2">Try adjusting your filters</p>
                    </div>
                  )}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                      disabled={filters.page === 0}
                      className="px-6 py-3 border border-gray-200 rounded-lg text-sm font-bold hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                      Previous
                    </button>
                    <motion.span
                      whileHover={{ scale: 1.1 }}
                      className="px-6 py-3 bg-gradient-primary text-white rounded-xl font-black shadow-glow"
                    >
                      {filters.page + 1}
                    </motion.span>
                    <button
                      onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                      disabled={filters.page >= pagination.totalPages - 1}
                      className="px-6 py-3 border border-gray-200 rounded-lg text-sm font-bold hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shop;

