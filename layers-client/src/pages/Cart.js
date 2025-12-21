import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchCart, removeFromCart } from '../store/slices/cartSlice';
import { cartService } from '../services/cartService';
import Button from '../components/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { cn } from '../utils/cn';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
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
      } catch (error) {
        alert('Failed to update quantity');
      }
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-royal border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background-default flex flex-col items-center justify-center py-20 px-4 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6 text-gray-400"
        >
          <ShoppingBag size={40} />
        </motion.div>
        <h2 className="text-3xl font-bold mb-4 font-display text-text-primary">Your cart is empty</h2>
        <p className="text-text-secondary mb-8 max-w-md">Looks like you haven't added anything to your cart yet. Explore our collection to find something you love.</p>
        <Link to="/shop">
          <Button variant="primary" size="lg" className="shadow-lg hover:shadow-xl">
            Start Shopping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-default pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black mb-8 font-display text-text-primary">SHOPPING CART</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.cartItemId}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="flex gap-6 p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                >
                  <div className="w-24 h-32 bg-background-subtle rounded-xl overflow-hidden flex-shrink-0">
                    <img
                      src={item.variant?.product?.images?.[0]?.imageUrl || '/placeholder-image.jpg'}
                      alt={item.variant?.product?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <Link to={`/product/${item.variant?.product?.productId}`} className="group">
                          <h3 className="font-bold text-lg text-text-primary group-hover:text-primary-royal transition-colors line-clamp-1">
                            {item.variant?.product?.name}
                          </h3>
                        </Link>
                        <button
                          onClick={async () => {
                            try {
                              await dispatch(removeFromCart(item.cartItemId)).unwrap();
                            } catch (error) {
                              alert('Failed to remove item');
                            }
                          }}
                          className="text-gray-400 hover:text-accent-red transition-colors p-1"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <p className="text-sm text-text-secondary mt-1">
                        {item.variant?.size} / {item.variant?.color}
                      </p>
                    </div>

                    <div className="flex justify-between items-end mt-4">
                      <div className="flex items-center border border-gray-200 rounded-lg h-9">
                        <button
                          onClick={() => handleQuantityChange(item.cartItemId, item.quantity - 1)}
                          className="px-3 h-full hover:bg-gray-50 text-text-secondary transition-colors"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item.cartItemId, item.quantity + 1)}
                          className="px-3 h-full hover:bg-gray-50 text-text-secondary transition-colors"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-lg font-bold text-text-primary">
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
            <div className="bg-white p-8 rounded-2xl shadow-card sticky top-24 border border-gray-100">
              <h2 className="text-xl font-bold mb-6 font-display">Order Summary</h2>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-text-secondary">
                  <span>Subtotal</span>
                  <span className="font-medium text-text-primary">₹{calculateTotal().toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Shipping</span>
                  <span className="text-green-600 font-bold">Free</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Tax</span>
                  <span className="text-text-muted text-sm">Calculated at checkout</span>
                </div>
                <div className="h-px bg-gray-100 my-4" />
                <div className="flex justify-between items-end">
                  <span className="font-bold text-lg text-text-primary">Total</span>
                  <span className="text-2xl font-black text-primary-royal">₹{calculateTotal().toLocaleString()}</span>
                </div>
              </div>

              <Button
                variant="primary"
                className="w-full mb-4 py-4 text-lg shadow-glow"
                onClick={() => navigate('/checkout')}
              >
                Checkout <ArrowRight className="ml-2 w-5 h-5" />
              </Button>

              <Link to="/shop" className="block text-center">
                <span className="text-sm font-bold text-text-secondary hover:text-primary-royal transition-colors">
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

