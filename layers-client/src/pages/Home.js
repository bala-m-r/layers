import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../store/slices/productSlice';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const dispatch = useDispatch();
  const { products, loading } = useSelector((state) => state.product);

  useEffect(() => {
    dispatch(fetchProducts({ page: 0, size: 8, sortBy: 'createdAt', sortDir: 'DESC' }));
  }, [dispatch]);

  return (
    <div className="min-h-screen">
      {/* Hero Banner Carousel */}
      <div className="relative h-96 bg-gradient-to-r from-primary-royal to-primary-powder mb-12">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white">
            <h1 className="text-5xl font-bold mb-4">Welcome to Layers</h1>
            <p className="text-xl mb-8">Premium Men's Fashion</p>
            <Link
              to="/shop"
              className="bg-white text-primary-royal px-8 py-3 rounded-lg font-semibold hover:bg-opacity-90 transition-colors inline-block"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </div>

      {/* New Arrivals Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">New Arrivals</h2>
        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products && products.length > 0 ? (
              products.map((product) => (
                <ProductCard key={product.productId} product={product} />
              ))
            ) : (
              <div className="col-span-4 text-center py-8 text-gray-500">No products found</div>
            )}
          </div>
        )}
      </div>

      {/* Best Sellers Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">Best Sellers</h2>
        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products && products.length > 0 ? (
              products.slice(0, 4).map((product) => (
                <ProductCard key={product.productId} product={product} />
              ))
            ) : (
              <div className="col-span-4 text-center py-8 text-gray-500">No products found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;

