import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Truck, CheckCircle, Clock, ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react';
import { orderService } from '../services/orderService';
import { cn } from '../utils/cn';

const Orders = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [isAuthenticated, navigate]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrders();
      // Sort orders by date descending
      const sortedOrders = (data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(sortedOrders);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStep = (status) => {
    switch (status) {
      case 'PENDING': return 1;
      case 'CONFIRMED': return 2;
      case 'SHIPPED': return 3;
      case 'DELIVERED': return 4;
      default: return 0;
    }
  };

  const steps = [
    { label: 'Pending', icon: Clock },
    { label: 'Confirmed', icon: CheckCircle },
    { label: 'Shipped', icon: Truck },
    { label: 'Delivered', icon: Package },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
          <p className="text-primary font-bold animate-pulse">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-20 md:pt-24 pb-8 md:pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl md:text-3xl font-black mb-2 text-primary">My Orders</h1>
        <p className="text-text-secondary mb-6 md:mb-8 text-sm md:text-base">Track and manage your recent purchases</p>

        {orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12 md:py-20 bg-white rounded-2xl md:rounded-3xl shadow-soft border-2 border-primary/10"
          >
            <div className="bg-primary/10 w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 text-primary">
              <ShoppingBag size={32} className="md:w-10 md:h-10" />
            </div>
            <h3 className="text-xl md:text-2xl font-black text-primary mb-2">No orders yet</h3>
            <p className="text-text-secondary mb-6 md:mb-8 text-sm md:text-base px-4">Looks like you haven't made any purchases yet.</p>
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/shop')}
              className="bg-gradient-primary text-white px-6 md:px-8 py-2.5 md:py-3 rounded-full font-black shadow-glow hover:shadow-glow-lg transition-all genz-button text-sm md:text-base"
            >
              Start Shopping
            </motion.button>
          </motion.div>
        ) : (
          <div className="space-y-6">
            <AnimatePresence>
              {orders.map((order, index) => {
                const currentStep = getStatusStep(order.orderStatus);
                const isExpanded = expandedOrder === order.orderId;

                return (
                  <motion.div
                    key={order.orderId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-xl md:rounded-2xl shadow-sm border-2 border-primary/10 overflow-hidden hover:shadow-md hover:border-primary/20 transition-all duration-300"
                  >
                    {/* Header Summary */}
                    <div
                      className="p-4 md:p-6 cursor-pointer"
                      onClick={() => setExpandedOrder(isExpanded ? null : order.orderId)}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4">
                        <div className="flex items-center gap-3 md:gap-4">
                          <div className="bg-primary/10 p-2 md:p-3 rounded-xl text-primary flex-shrink-0">
                            <Package size={20} className="md:w-6 md:h-6" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-black text-base md:text-lg text-primary">Order #{order.orderId}</h3>
                            <p className="text-xs md:text-sm text-text-secondary">
                              {new Date(order.createdAt).toLocaleDateString(undefined, {
                                year: 'numeric', month: 'long', day: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-4">
                          <div className="text-left md:text-right">
                            <p className="text-xs md:text-sm text-text-secondary">Total</p>
                            <p className="font-black text-base md:text-lg text-primary">₹{(order.totalAmount || 0).toLocaleString()}</p>
                          </div>
                          <div className="bg-primary/10 p-2 rounded-full transition-transform duration-300 flex-shrink-0" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                            <ChevronDown size={18} className="text-primary" />
                          </div>
                        </div>
                      </div>

                      {/* Mini Stepper */}
                      <div className="mt-4 md:mt-6 pt-3 md:pt-4 border-t-2 border-primary/10">
                        <div className="flex justify-between items-center relative">
                          {/* Progress Bar background */}
                          <div className="absolute top-1/2 left-0 w-full h-1 bg-primary/10 -translate-y-1/2 z-0 rounded-full" />
                          {/* Active Progress Bar */}
                          <div
                            className="absolute top-1/2 left-0 h-1 bg-gradient-primary -translate-y-1/2 z-0 rounded-full transition-all duration-1000"
                            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                          />

                          {steps.map((step, i) => {
                            const isActive = i + 1 <= currentStep;
                            const Icon = step.icon;

                            return (
                              <div key={i} className="relative z-10 flex flex-col items-center gap-1 md:gap-2">
                                <div className={cn(
                                  "w-6 h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center transition-all duration-500 border-2",
                                  isActive
                                    ? "bg-gradient-primary border-primary text-white shadow-glow scale-110"
                                    : "bg-white border-primary/20 text-primary/30"
                                )}>
                                  <Icon size={12} className="md:w-3.5 md:h-3.5" />
                                </div>
                                <span className={cn(
                                  "text-[10px] md:text-xs font-black absolute -bottom-5 md:-bottom-6 whitespace-nowrap transition-colors duration-300 hidden sm:block",
                                  isActive ? "text-primary" : "text-text-secondary"
                                )}>
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="bg-gray-50/50 border-t border-gray-100"
                        >
                          <div className="p-4 md:p-6">
                            <h4 className="font-black text-primary mb-3 md:mb-4 text-sm md:text-base">Items Ordered</h4>
                            <div className="space-y-3 md:space-y-4">
                              {order.items?.map((item) => (
                                <div key={item.orderItemId} className="flex gap-3 md:gap-4 items-center bg-white p-3 rounded-xl border-2 border-primary/10 shadow-sm">
                                  <div className="w-12 h-12 md:w-16 md:h-16 bg-primary/10 rounded-lg overflow-hidden shrink-0">
                                    {item.variant?.product?.images?.[0]?.imageUrl ? (
                                      <img
                                        src={item.variant.product.images[0].imageUrl}
                                        alt={item.variant.product.name}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-primary/30">
                                        <ShoppingBag size={16} className="md:w-5 md:h-5" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h5 className="font-black text-primary text-sm md:text-base line-clamp-1">{item.variant?.product?.name}</h5>
                                    <div className="flex flex-wrap gap-2 text-xs md:text-sm text-text-secondary mt-1">
                                      <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-bold">{item.variant?.size}</span>
                                      <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-bold">{item.variant?.color}</span>
                                      <span className="font-bold">Qty: {item.quantity}</span>
                                    </div>
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <p className="font-black text-primary text-sm md:text-base">₹{((item.price || 0) * (item.quantity || 0)).toLocaleString()}</p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="mt-4 md:mt-6 flex flex-col sm:flex-row justify-end gap-2 md:gap-3 border-t-2 border-primary/10 pt-3 md:pt-4">
                              {order.orderStatus === 'DELIVERED' && (
                                <button className="text-xs md:text-sm font-black text-primary hover:text-primary-dark underline order-2 sm:order-1">
                                  Return Item
                                </button>
                              )}
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-3 md:px-4 py-2 bg-gradient-primary text-white rounded-xl text-xs md:text-sm font-black hover:shadow-glow transition-all shadow-glow order-1 sm:order-2"
                              >
                                Download Invoice
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;

