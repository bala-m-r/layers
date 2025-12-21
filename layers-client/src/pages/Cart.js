import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchCart, removeFromCart } from '../store/slices/cartSlice';
import { cartService } from '../services/cartService';
import { useToast } from '../contexts/ToastContext';
import Button from '../components/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { cn } from '../utils/cn';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { items, loading } = useSelector((state) => state.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    } else {
      navigate('/login');
    }
  }, [dispatch, isAuthenticated, navigate]);

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      const price = item.variant?.price || 0;
      const quantity = item.quantity || 0;
      return sum + (price * quantity);
    }, 0);
  };

  const handleQuantityChange = async (cartItemId, newQuantity) => {
    if (newQuantity <= 0) {
      // Optimistic update could be done here, but for now we wait for dispatch
      dispatch(removeFromCart(cartItemId));
    } else {
      try {
        // Optimistically update UI would be better, but we'll stick to simple flow
        await cartService.updateCartItemQuantity(cartItemId, newQuantity);
        dispatch(fetchCart());
        showToast('Quantity updated successfully', 'success');
      } catch (error) {
        showToast('Failed to update quantity: ' + (error.message || 'Unknown error'), 'error');
      }
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center py-12 md:py-20 px-4 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-20 h-20 md:w-24 md:h-24 bg-primary/10 rounded-full flex items-center justify-center mb-4 md:mb-6 text-primary"
        >
          <ShoppingBag size={32} className="md:w-10 md:h-10" />
        </motion.div>
        <h2 className="text-2xl md:text-3xl font-black mb-3 md:mb-4 font-display text-primary">Your cart is empty</h2>
        <p className="text-text-secondary mb-6 md:mb-8 max-w-md text-sm md:text-base px-4">Looks like you haven't added anything to your cart yet. Explore our collection to find something you love.</p>
        <Link to="/shop">
          <Button variant="primary" size="lg" className="shadow-glow">
            Start Shopping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-20 md:pt-24 pb-12 md:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl md:text-3xl font-black mb-6 md:mb-8 font-display text-primary">SHOPPING CART</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-12">

          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.cartItemId}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="flex flex-col sm:flex-row gap-4 p-4 md:p-6 bg-white rounded-xl md:rounded-2xl shadow-sm border-2 border-primary/10 hover:shadow-md hover:border-primary/20 transition-all"
                >
                  <div className="w-full sm:w-24 h-48 sm:h-32 bg-primary/5 rounded-xl overflow-hidden flex-shrink-0">
                    <img
                      src={item.variant?.product?.images?.[0]?.imageUrl || '/placeholder-image.jpg'}
                      alt={item.variant?.product?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div className="flex-1">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <Link to={`/product/${item.variant?.product?.productId}`} className="group flex-1 min-w-0">
                          <h3 className="font-bold text-base md:text-lg text-primary group-hover:text-primary-dark transition-colors line-clamp-2">
                            {item.variant?.product?.name}
                          </h3>
                        </Link>
                        <button
                          onClick={async () => {
                            try {
                              await dispatch(removeFromCart(item.cartItemId)).unwrap();
                              showToast('Item removed from cart', 'success');
                            } catch (error) {
                              showToast('Failed to remove item: ' + (error.message || 'Unknown error'), 'error');
                            }
                          }}
                          className="text-text-secondary hover:text-accent-red transition-colors p-1 flex-shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <p className="text-sm text-text-secondary mb-3">
                        {item.variant?.size} / {item.variant?.color}
                      </p>
                    </div>

                    <div className="flex justify-between items-center gap-4 mt-4 pt-4 border-t border-primary/10">
                      <div className="flex items-center border-2 border-primary/30 rounded-lg h-9">
                        <button
                          onClick={() => handleQuantityChange(item.cartItemId, item.quantity - 1)}
                          className="px-3 h-full hover:bg-primary/10 text-primary transition-colors font-bold"
                          aria-label="Decrease quantity"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-primary">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item.cartItemId, item.quantity + 1)}
                          className="px-3 h-full hover:bg-primary/10 text-primary transition-colors font-bold"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-lg md:text-xl font-black text-primary">
                        ₹{((item.variant?.price || 0) * (item.quantity || 0)).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white p-4 md:p-6 lg:p-8 rounded-xl md:rounded-2xl shadow-card sticky top-20 md:top-24 border-2 border-primary/10">
              <h2 className="text-lg md:text-xl font-black mb-4 md:mb-6 font-display text-primary">Order Summary</h2>
              <div className="space-y-3 md:space-y-4 mb-6 md:mb-8">
                <div className="flex justify-between text-text-secondary text-sm md:text-base">
                  <span>Subtotal</span>
                  <span className="font-bold text-primary">₹{calculateTotal().toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-text-secondary text-sm md:text-base">
                  <span>Shipping</span>
                  <span className="text-accent-green font-bold">Free</span>
                </div>
                <div className="flex justify-between text-text-secondary text-sm md:text-base">
                  <span>Tax</span>
                  <span className="text-text-muted text-xs md:text-sm">Calculated at checkout</span>
                </div>
                <div className="h-px bg-primary/20 my-3 md:my-4" />
                <div className="flex justify-between items-end">
                  <span className="font-bold text-base md:text-lg text-primary">Total</span>
                  <span className="text-xl md:text-2xl font-black text-primary">₹{calculateTotal().toLocaleString()}</span>
                </div>
              </div>

              <Button
                variant="primary"
                className="w-full mb-3 md:mb-4 py-3 md:py-4 text-base md:text-lg shadow-glow"
                onClick={() => navigate('/checkout')}
              >
                Checkout <ArrowRight className="ml-2 w-4 h-4 md:w-5 md:h-5" />
              </Button>

              <Link to="/shop" className="block text-center">
                <span className="text-xs md:text-sm font-bold text-text-secondary hover:text-primary transition-colors">
                  Continue Shopping
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

