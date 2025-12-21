import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Eye, Heart } from 'lucide-react';
import { addToCart } from '../store/slices/cartSlice';
import { cn } from '../utils/cn';

const ProductCard = ({ product }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const dispatch = useDispatch();

  if (!product) return null;

  const primaryImage = product.images?.find((img) => img.isPrimary) || product.images?.[0];
  const imageUrl = primaryImage?.imageUrl || "/placeholder-image.jpg";
  const basePrice = product.basePrice || 0;

  // Mock colors for now
  const colors = ['#000000', '#F5F5F5', '#4169E1'];

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAdding(true);
    // Simulate API call
    setTimeout(() => setIsAdding(false), 800);
    // dispatch(addToCart({ variantId: product.variants?.[0]?.variantId, quantity: 1 }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group relative w-full"
    >
      <Link to={`/product/${product.productId}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-background-subtle">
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
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.brand && (
              <span className="bg-white/95 backdrop-blur-md px-3 py-1 rounded text-[10px] uppercase font-bold tracking-widest text-text-primary shadow-sm">
                {product.brand}
              </span>
            )}
            {/* Mock New Tag */}
            <span className="bg-primary-royal text-white px-3 py-1 rounded text-[10px] uppercase font-bold tracking-widest shadow-sm self-start">
              New
            </span>
          </div>

          {/* Wishlist Button */}
          <button className="absolute top-3 right-3 p-2.5 rounded-full bg-white/90 backdrop-blur-sm text-text-secondary hover:text-accent-red hover:bg-white transition-all shadow-sm opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-300">
            <Heart size={18} />
          </button>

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
                <button
                  onClick={handleQuickAdd}
                  className="flex-1 bg-white text-text-primary font-bold py-3.5 rounded-lg shadow-floating flex items-center justify-center gap-2 hover:bg-primary-royal hover:text-white transition-all transform active:scale-95"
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
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Product Info */}
        <div className="mt-5 space-y-1.5 px-1">
          <div className="flex justify-between items-start gap-4">
            <h3 className="font-display font-bold text-text-primary text-lg leading-tight group-hover:text-primary-royal transition-colors line-clamp-1">
              {product.name}
            </h3>
            <span className="font-bold text-text-primary font-display tabular-nums">
              ₹{basePrice.toLocaleString()}
            </span>
          </div>

          <p className="text-sm text-text-muted line-clamp-1 font-medium">{product.categoryName || "Collection 2025"}</p>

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
    </motion.div>
  );
};

export default ProductCard;
