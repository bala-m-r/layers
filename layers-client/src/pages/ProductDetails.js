import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import Button from '../components/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Star, ShieldCheck, Truck, ArrowRight } from 'lucide-react';
import { cn } from '../utils/cn';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentProduct, loading } = useSelector((state) => state.product);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    dispatch(fetchProductById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (currentProduct?.variants?.length > 0) {
      const defaultVariant = currentProduct.variants[0];
      setSelectedVariant(defaultVariant);
      setSelectedSize(defaultVariant.size);
    }
  }, [currentProduct]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert('Please login to add items to cart');
      navigate('/login');
      return;
    }
    if (!selectedVariant) {
      alert('Please select a size');
      return;
    }
    try {
      await dispatch(addToCart({ variantId: selectedVariant.variantId, quantity })).unwrap();
      alert('Item added to cart successfully!');
    } catch (error) {
      alert('Failed to add item to cart: ' + (error.message || 'Unknown error'));
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      alert('Please login to continue');
      navigate('/login');
      return;
    }
    if (!selectedVariant) {
      alert('Please select a size');
      return;
    }
    try {
      await dispatch(addToCart({ variantId: selectedVariant.variantId, quantity })).unwrap();
      navigate('/checkout');
    } catch (error) {
      alert('Failed to add item to cart: ' + (error.message || 'Unknown error'));
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-royal border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (!currentProduct) {
    return <div className="text-center py-20 text-2xl font-bold font-display">Product not found</div>;
  }

  const images = currentProduct.images || [];
  const availableSizes = [...new Set(currentProduct.variants?.map(v => v.size) || [])];

  return (
    <div className="min-h-screen bg-background-default pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
          {/* Image Gallery */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative aspect-[3/4] bg-gray-100 rounded-2xl overflow-hidden shadow-soft"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImageIndex}
                  src={images[currentImageIndex]?.imageUrl || '/placeholder-image.jpg'}
                  alt={currentProduct.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
            </motion.div>

            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
              {images.map((image, index) => (
                <button
                  key={image.imageId}
                  onClick={() => setCurrentImageIndex(index)}
                  className={cn(
                    "relative w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden transition-all duration-300",
                    index === currentImageIndex ? "ring-2 ring-offset-2 ring-primary-royal opacity-100" : "opacity-60 hover:opacity-100"
                  )}
                >
                  <img
                    src={image.imageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="mb-2">
                <span className="text-primary-royal font-bold tracking-widest uppercase text-sm">New Arrival</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black mb-4 font-display text-text-primary leading-tight">{currentProduct.name}</h1>

              <div className="flex items-center gap-4 mb-8">
                <p className="text-3xl font-bold text-text-primary">
                  ₹{selectedVariant?.price ? selectedVariant.price.toLocaleString() : (currentProduct.basePrice || 0).toLocaleString()}
                </p>
                <div className="flex items-center gap-1 text-accent-amber">
                  <Star className="fill-current w-5 h-5" />
                  <span className="font-bold text-text-primary ml-1">4.9</span>
                  <span className="text-text-muted text-sm font-normal">(128 Reviews)</span>
                </div>
              </div>

              <p className="text-lg text-text-secondary mb-10 leading-relaxed font-light">{currentProduct.description}</p>

              {/* Size Selector */}
              <div className="mb-10">
                <div className="flex justify-between items-center mb-4">
                  <label className="text-sm font-bold uppercase tracking-wider text-text-primary">Select Size</label>
                  <button className="text-sm text-primary-royal underline hover:text-primary-dark">Size Guide</button>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                  {availableSizes.map((size) => {
                    const variant = currentProduct.variants.find(v => v.size === size);
                    const isInStock = variant?.inventory?.stock > 0;
                    const isSelected = selectedSize === size;

                    return (
                      <button
                        key={size}
                        onClick={() => {
                          setSelectedSize(size);
                          setSelectedVariant(variant);
                        }}
                        disabled={!isInStock}
                        className={cn(
                          "py-3 rounded-lg font-bold text-sm transition-all duration-200 border-2",
                          isSelected ? "border-primary-royal bg-primary-royal text-text-light" : "border-gray-200 text-text-secondary hover:border-gray-300",
                          !isInStock && "opacity-40 cursor-not-allowed bg-gray-50 decoration-slate-400 line-through"
                        )}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                <div className="flex items-center border-2 border-gray-200 rounded-lg h-[52px]">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 h-full hover:bg-gray-50 text-text-secondary font-bold text-xl transition-colors"
                  >-</button>
                  <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    disabled={selectedVariant?.inventory?.stock <= quantity}
                    className="px-4 h-full hover:bg-gray-50 text-text-secondary font-bold text-xl transition-colors disabled:opacity-30"
                  >+</button>
                </div>
                <Button
                  onClick={handleAddToCart}
                  variant="primary"
                  size="lg"
                  className="flex-1 shadow-glow"
                >
                  Add to Cart
                </Button>
                <button className="p-3 border-2 border-gray-200 rounded-lg hover:border-accent-red hover:text-accent-red transition-all">
                  <ShieldCheck className="w-6 h-6" />
                </button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-2 gap-6 pt-8 border-t border-gray-100">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-green-100 rounded-full text-green-600 mt-1">
                    <Check size={16} strokeWidth={3} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Authenticity Guaranteed</h4>
                    <p className="text-xs text-text-muted mt-1">Verified by our experts.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-100 rounded-full text-blue-600 mt-1">
                    <Truck size={16} strokeWidth={3} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Free Shipping</h4>
                    <p className="text-xs text-text-muted mt-1">On orders over ₹5000.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;

