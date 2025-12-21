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
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-royal"></div>
          <p className="text-gray-500 animate-pulse">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black mb-2 text-text-primary">My Orders</h1>
        <p className="text-text-secondary mb-8">Track and manage your recent purchases</p>

        {orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 bg-white rounded-3xl shadow-soft"
          >
            <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
              <ShoppingBag size={40} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No orders yet</h3>
            <p className="text-gray-500 mb-8">Looks like you haven't made any purchases yet.</p>
            <button
              onClick={() => navigate('/shop')}
              className="bg-primary-royal text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-primary-royal/30 hover:bg-primary-dark transition-all transform hover:-translate-y-1"
            >
              Start Shopping
            </button>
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
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-soft transition-all duration-300"
                  >
                    {/* Header Summary */}
                    <div
                      className="p-6 cursor-pointer"
                      onClick={() => setExpandedOrder(isExpanded ? null : order.orderId)}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="bg-primary-light/20 p-3 rounded-xl text-primary-royal">
                            <Package size={24} />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">Order #{order.orderId}</h3>
                            <p className="text-sm text-gray-500">
                              {new Date(order.createdAt).toLocaleDateString(undefined, {
                                year: 'numeric', month: 'long', day: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right hidden md:block">
                            <p className="text-sm text-gray-500">Total Amount</p>
                            <p className="font-bold text-lg text-primary-royal">₹{(order.totalAmount || 0).toLocaleString()}</p>
                          </div>
                          <div className="bg-gray-100 p-2 rounded-full transition-transform duration-300" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                            <ChevronDown size={20} className="text-gray-600" />
                          </div>
                        </div>
                      </div>

                      {/* Mini Stepper (Always visible if space permits, or just current status text) */}
                      <div className="mt-6 pt-4 border-t border-gray-100">
                        <div className="flex justify-between items-center relative">
                          {/* Progress Bar background */}
                          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -translate-y-1/2 z-0 rounded-full" />
                          {/* Active Progress Bar */}
                          <div
                            className="absolute top-1/2 left-0 h-1 bg-primary-royal -translate-y-1/2 z-0 rounded-full transition-all duration-1000"
                            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                          />

                          {steps.map((step, i) => {
                            const isActive = i + 1 <= currentStep;
                            const isCurrent = i + 1 === currentStep;
                            const Icon = step.icon;

                            return (
                              <div key={i} className="relative z-10 flex flex-col items-center gap-2">
                                <div className={cn(
                                  "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 border-2",
                                  isActive
                                    ? "bg-primary-royal border-primary-royal text-white shadow-md scale-110"
                                    : "bg-white border-gray-200 text-gray-300"
                                )}>
                                  <Icon size={14} />
                                </div>
                                <span className={cn(
                                  "text-xs font-semibold absolute -bottom-6 whitespace-nowrap transition-colors duration-300",
                                  isActive ? "text-primary-royal" : "text-gray-300"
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
                          <div className="p-6">
                            <h4 className="font-bold text-gray-700 mb-4">Items Ordered</h4>
                            <div className="space-y-4">
                              {order.items?.map((item) => (
                                <div key={item.orderItemId} className="flex gap-4 items-center bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                                  <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                                    {item.variant?.product?.images?.[0]?.imageUrl ? (
                                      <img
                                        src={item.variant.product.images[0].imageUrl}
                                        alt={item.variant.product.name}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                                        <ShoppingBag size={20} />
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <h5 className="font-bold text-gray-800">{item.variant?.product?.name}</h5>
                                    <div className="flex gap-2 text-sm text-gray-500 mt-1">
                                      <span className="bg-gray-100 px-2 py-0.5 rounded text-xs">{item.variant?.size}</span>
                                      <span className="bg-gray-100 px-2 py-0.5 rounded text-xs">{item.variant?.color}</span>
                                      <span>Qty: {item.quantity}</span>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-bold text-gray-800">₹{((item.price || 0) * (item.quantity || 0)).toLocaleString()}</p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="mt-6 flex justify-end gap-3 border-t border-gray-200 pt-4">
                              {order.orderStatus === 'DELIVERED' && (
                                <button className="text-sm font-bold text-gray-600 hover:text-primary-royal underline">
                                  Return Item
                                </button>
                              )}
                              <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors">
                                Download Invoice
                              </button>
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

