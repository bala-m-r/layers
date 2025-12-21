import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById } from '../store/slices/productSlice';
import { addToCart, fetchCart } from '../store/slices/cartSlice';
import Button from '../components/Button';
import Toast from '../components/Toast';
import SignInModal from '../components/SignInModal';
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
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' });

  useEffect(() => {
    dispatch(fetchProductById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (currentProduct?.variants?.length > 0) {
      const defaultVariant = currentProduct.variants[0];
      setSelectedVariant(defaultVariant);
      setSelectedSize(defaultVariant.size);
      // Set images for the default variant
      if (defaultVariant.images && defaultVariant.images.length > 0) {
        setCurrentImageIndex(0);
      }
    }
  }, [currentProduct]);

  // Update images when variant changes
  useEffect(() => {
    if (selectedVariant?.images && selectedVariant.images.length > 0) {
      setCurrentImageIndex(0);
    } else if (currentProduct?.images && currentProduct.images.length > 0) {
      setCurrentImageIndex(0);
    }
  }, [selectedVariant, currentProduct]);

  const showToast = (message, type = 'success') => {
    setToast({ isVisible: true, message, type });
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      setShowSignInModal(true);
      return;
    }
    if (!selectedVariant) {
      showToast('Please select a size', 'warning');
      return;
    }
    try {
      await dispatch(addToCart({ variantId: selectedVariant.variantId, quantity })).unwrap();
      await dispatch(fetchCart()); // Refresh cart to update count
      showToast('Item added to cart successfully!', 'success');
    } catch (error) {
      showToast('Failed to add item to cart: ' + (error.message || 'Unknown error'), 'error');
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      setShowSignInModal(true);
      return;
    }
    if (!selectedVariant) {
      showToast('Please select a size', 'warning');
      return;
    }
    try {
      await dispatch(addToCart({ variantId: selectedVariant.variantId, quantity })).unwrap();
      await dispatch(fetchCart());
      navigate('/checkout');
    } catch (error) {
      showToast('Failed to add item to cart: ' + (error.message || 'Unknown error'), 'error');
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (!currentProduct) {
    return <div className="text-center py-20 text-2xl font-black font-display text-primary bg-white min-h-screen">Product not found</div>;
  }

  // Get images: variant-specific images take priority, fallback to product images
  const images = selectedVariant?.images && selectedVariant.images.length > 0
    ? selectedVariant.images
    : (currentProduct.images || []);
  const availableSizes = [...new Set(currentProduct.variants?.map(v => v.size) || [])];

  return (
    <div className="min-h-screen bg-white pt-20 md:pt-24 pb-12 md:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 lg:gap-20">
          {/* Image Gallery */}
          <div className="space-y-4 md:space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative aspect-[3/4] bg-primary/5 rounded-xl md:rounded-2xl overflow-hidden shadow-card"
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

            <div className="flex gap-3 md:gap-4 overflow-x-auto pb-2 scrollbar-hide">
              {images.map((image, index) => (
                <motion.button
                  key={image.imageId}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentImageIndex(index)}
                  className={cn(
                    "relative w-16 h-16 md:w-24 md:h-24 flex-shrink-0 rounded-lg md:rounded-xl overflow-hidden transition-all duration-300 border-2",
                    index === currentImageIndex ? "border-primary shadow-glow opacity-100" : "border-primary/20 opacity-60 hover:opacity-100 hover:border-primary/50"
                  )}
                >
                  <img
                    src={image.imageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </motion.button>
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
                <span className="text-primary font-black tracking-widest uppercase text-xs md:text-sm bg-primary/10 px-3 py-1 rounded-full">New Arrival</span>
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-black mb-3 md:mb-4 font-display text-primary leading-tight">{currentProduct.name}</h1>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 md:gap-4 mb-6 md:mb-8">
                <p className="text-2xl md:text-3xl font-black text-primary">
                  ₹{selectedVariant?.price ? selectedVariant.price.toLocaleString() : (currentProduct.basePrice || 0).toLocaleString()}
                </p>
                <div className="flex items-center gap-1 text-accent-yellow">
                  <Star className="fill-current w-4 h-4 md:w-5 md:h-5" />
                  <span className="font-black text-primary ml-1 text-sm md:text-base">4.9</span>
                  <span className="text-text-secondary text-xs md:text-sm font-medium">(128 Reviews)</span>
                </div>
              </div>

              <p className="text-base md:text-lg text-text-secondary mb-6 md:mb-10 leading-relaxed font-medium">{currentProduct.description}</p>

              {/* Size Selector */}
              <div className="mb-6 md:mb-10">
                <div className="flex justify-between items-center mb-3 md:mb-4">
                  <label className="text-xs md:text-sm font-black uppercase tracking-wider text-primary">Select Size</label>
                  <button className="text-xs md:text-sm text-primary underline hover:text-primary-dark font-bold">Size Guide</button>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 md:gap-3">
                  {availableSizes.map((size) => {
                    const variant = currentProduct.variants.find(v => v.size === size);
                    const isInStock = variant?.inventory?.stock > 0;
                    const isSelected = selectedSize === size;

                    return (
                      <motion.button
                        key={size}
                        whileHover={isInStock ? { scale: 1.05 } : {}}
                        whileTap={isInStock ? { scale: 0.95 } : {}}
                        onClick={() => {
                          setSelectedSize(size);
                          setSelectedVariant(variant);
                          // Reset to first image when variant changes
                          if (variant?.images && variant.images.length > 0) {
                            setCurrentImageIndex(0);
                          } else if (currentProduct?.images && currentProduct.images.length > 0) {
                            setCurrentImageIndex(0);
                          }
                        }}
                        disabled={!isInStock}
                        className={cn(
                          "py-2 md:py-3 rounded-xl font-black text-xs md:text-sm transition-all duration-200 border-2",
                          isSelected ? "border-primary bg-gradient-primary text-white shadow-glow" : "border-primary/30 text-primary hover:border-primary hover:bg-primary/10",
                          !isInStock && "opacity-40 cursor-not-allowed bg-primary/5 line-through"
                        )}
                      >
                        {size}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4 mb-6 md:mb-10">
                <div className="flex items-center border-2 border-primary/30 rounded-xl h-12 md:h-[52px]">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 md:px-4 h-full hover:bg-primary/10 text-primary font-black text-lg md:text-xl transition-colors"
                  >-</motion.button>
                  <span className="w-10 md:w-12 text-center font-black text-base md:text-lg text-primary">{quantity}</span>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setQuantity(quantity + 1)}
                    disabled={selectedVariant?.inventory?.stock <= quantity}
                    className="px-3 md:px-4 h-full hover:bg-primary/10 text-primary font-black text-lg md:text-xl transition-colors disabled:opacity-30"
                  >+</motion.button>
                </div>
                <Button
                  onClick={handleAddToCart}
                  variant="primary"
                  size="lg"
                  className="flex-1 shadow-glow text-sm md:text-base"
                >
                  Add to Cart
                </Button>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-3 border-2 border-primary/30 rounded-xl hover:border-primary hover:text-primary transition-all"
                >
                  <ShieldCheck className="w-5 h-5 md:w-6 md:h-6" />
                </motion.button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 pt-6 md:pt-8 border-t-2 border-primary/10">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-accent-green/20 rounded-full text-accent-green mt-1 flex-shrink-0">
                    <Check size={14} className="md:w-4 md:h-4" strokeWidth={3} />
                  </div>
                  <div>
                    <h4 className="font-black text-xs md:text-sm text-primary">Authenticity Guaranteed</h4>
                    <p className="text-xs text-text-secondary mt-1">Verified by our experts.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/20 rounded-full text-primary mt-1 flex-shrink-0">
                    <Truck size={14} className="md:w-4 md:h-4" strokeWidth={3} />
                  </div>
                  <div>
                    <h4 className="font-black text-xs md:text-sm text-primary">Free Shipping</h4>
                    <p className="text-xs text-text-secondary mt-1">On orders over ₹5000.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={() => setToast({ ...toast, isVisible: false })}
      />

      {/* Sign In Modal */}
      <SignInModal
        isOpen={showSignInModal}
        onClose={() => setShowSignInModal(false)}
        message="Please sign in to add items to your cart"
      />
    </div>
  );
};

export default ProductDetails;

