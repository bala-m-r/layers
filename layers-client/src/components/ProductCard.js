import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Eye, Heart } from 'lucide-react';
import { addToCart, fetchCart } from '../store/slices/cartSlice';
import SignInModal from './SignInModal';
import Toast from './Toast';
import { cn } from '../utils/cn';

const ProductCard = ({ product }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' });
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  if (!product) return null;

  const primaryImage = product.images?.find((img) => img.isPrimary) || product.images?.[0];
  const imageUrl = primaryImage?.imageUrl || "/placeholder-image.jpg";
  const basePrice = product.basePrice || 0;
  const firstVariant = product.variants?.[0];

  // Mock colors for now
  const colors = ['#000000', '#F5F5F5', '#4169E1'];

  const showToast = (message, type = 'success') => {
    setToast({ isVisible: true, message, type });
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      setShowSignInModal(true);
      return;
    }

    if (!firstVariant) {
      showToast('Product variant not available', 'warning');
      return;
    }

    setIsAdding(true);
    try {
      await dispatch(addToCart({ variantId: firstVariant.variantId, quantity: 1 })).unwrap();
      await dispatch(fetchCart()); // Refresh cart count
      showToast('Added to cart!', 'success');
    } catch (error) {
      showToast('Failed to add to cart: ' + (error.message || 'Unknown error'), 'error');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group relative w-full genz-card"
    >
      <Link to={`/product/${product.productId}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white shadow-card hover:shadow-floating transition-all duration-500">
          <motion.img
            src={imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-in-out will-change-transform"
            animate={{ scale: isHovered ? 1.05 : 1 }}
          />

          {/* Overlay Gradient */}
          <div className={cn(
            "absolute inset-0 bg-black/5 transition-opacity duration-300",
            isHovered ? "opacity-100" : "opacity-0"
          )} />

          {/* Badges */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="absolute top-3 left-3 flex flex-col gap-2 z-10"
          >
            {product.brand && (
              <motion.span
                whileHover={{ scale: 1.1 }}
                className="glass px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-widest text-primary shadow-soft"
              >
                {product.brand}
              </motion.span>
            )}
            <motion.span
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="bg-gradient-primary text-white px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-widest shadow-glow self-start"
            >
              New
            </motion.span>
          </motion.div>

          {/* Wishlist Button */}
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            whileHover={{ scale: 1.1, rotate: 10 }}
            whileTap={{ scale: 0.9 }}
            animate={isHovered ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
            className="absolute top-3 right-3 p-2.5 rounded-full glass text-primary hover:text-accent-red transition-all shadow-soft z-10"
          >
            <Heart size={18} fill="currentColor" />
          </motion.button>

          {/* Quick Add Overlay */}
          <AnimatePresence>
            {isHovered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.2 }}
                className="absolute bottom-4 left-4 right-4 flex gap-2"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleQuickAdd}
                  className="flex-1 bg-gradient-primary text-white font-bold py-3.5 rounded-xl shadow-glow hover:shadow-glow-lg flex items-center justify-center gap-2 transition-all genz-button"
                >
                  {isAdding ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className="w-5 h-5 border-2 border-current border-t-transparent rounded-full"
                    />
                  ) : (
                    <>
                      <ShoppingBag size={18} />
                      <span className="text-xs uppercase tracking-wider">Quick Add</span>
                    </>
                  )}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Product Info */}
        <div className="mt-5 space-y-2 px-1">
          <div className="flex justify-between items-start gap-4">
            <h3 className="font-display font-black text-primary text-lg leading-tight group-hover:text-primary-dark transition-colors line-clamp-1">
              {product.name}
            </h3>
            <motion.span
              whileHover={{ scale: 1.1 }}
              className="font-black text-primary font-display tabular-nums text-xl"
            >
              ₹{basePrice.toLocaleString()}
            </motion.span>
          </div>

          <p className="text-sm text-text-secondary line-clamp-1 font-semibold">{product.categoryName || "Collection 2025"}</p>

          {/* Color Swatches - Visible only on hover or always? Let's keep visible */}
          <div className="flex gap-1.5 pt-1">
            {colors.map((color, i) => (
              <div
                key={i}
                className={cn(
                  "w-3 h-3 rounded-full border border-gray-200 transition-transform hover:scale-125 cursor-pointer",
                  i === 0 && "ring-1 ring-offset-2 ring-gray-300"
                )}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      </Link>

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
    </motion.div>
  );
};

export default ProductCard;
