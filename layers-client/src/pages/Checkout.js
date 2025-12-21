import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import { motion } from 'framer-motion';
import { CreditCard, MapPin, Truck, CheckCircle, AlertCircle } from 'lucide-react';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import { addressService } from '../services/addressService';
import { couponService } from '../services/couponService';
import { cn } from '../utils/cn';

const Checkout = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { items } = useSelector((state) => state.cart);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1); // 1: Address, 2: Payment

  const [address, setAddress] = useState({
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India'
  });

  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) navigate('/login');
    if (items.length === 0) navigate('/cart');
  }, [isAuthenticated, items, navigate]);

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => {
      const price = item.variant?.price || 0;
      const quantity = item.quantity || 0;
      return sum + (price * quantity);
    }, 0);
  };
  
  const calculateTotal = () => {
    return Math.max(0, calculateSubtotal() - discountAmount);
  };
  
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }
    try {
      const discount = await couponService.applyCoupon(couponCode, calculateSubtotal());
      setDiscountAmount(discount);
      setAppliedCoupon(couponCode);
      setCouponSuccess('Coupon applied successfully!');
      setCouponError('');
    } catch (error) {
      setCouponError(error.response?.data || 'Invalid coupon code');
      setCouponSuccess('');
      setDiscountAmount(0);
      setAppliedCoupon(null);
    }
  };

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (!address.addressLine1 || !address.city || !address.state || !address.pincode) {
      showToast('Please fill in all required address fields', 'warning');
      return;
    }
    setCurrentStep(2);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      // 1. Create/Save Address
      const addressResponse = await addressService.createAddress(address);
      const addressId = addressResponse.addressId;

      // 2. Create Order
      const orderResponse = await orderService.createOrder(addressId, appliedCoupon || null);
      const { orderId, amount } = orderResponse;

      // 3. Initialize Razorpay
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'your-razorpay-key-id',
        amount: typeof amount === 'string' ? parseInt(amount) : amount,
        currency: 'INR',
        name: 'LAYERS', // Note: Razorpay payment modal - font controlled by Razorpay
        description: `Order #${orderId}`,
        order_id: orderId,
        handler: async (response) => {
          try {
            await paymentService.verifyPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature
            );
            showToast('Payment successful! Order placed.', 'success');
            navigate('/orders');
          } catch (error) {
            showToast('Payment verification failed: ' + (error.response?.data || error.message), 'error');
          }
        },
        prefill: {
          name: user?.username || 'Customer',
          email: user?.email || 'customer@example.com',
          contact: '9999999999',
        },
        theme: {
          color: '#4169E1', // Primary Royal
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          }
        }
      };

      if (!window.Razorpay) {
        showToast('Razorpay SDK not loaded. Check internet connection.', 'error');
        setLoading(false);
        return;
      }

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response) {
        showToast('Payment failed: ' + response.error.description, 'error');
        setLoading(false);
      });
      razorpay.open();
    } catch (error) {
      console.error(error);
      showToast('Failed to process order: ' + (error.response?.data?.message || error.message), 'error');
      setLoading(false);
    }
  };

  // Input styles
  const inputClass = "w-full bg-white border-2 border-primary/30 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-primary placeholder:text-primary/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 text-sm md:text-base";
  const labelClass = "block text-xs md:text-sm font-bold text-primary mb-1.5 md:mb-2";

  return (
    <div className="min-h-screen bg-white pt-20 md:pt-24 pb-8 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8"
        >
          {/* LEFT COLUMN: Steps */}
          <div className="lg:col-span-7 space-y-4 md:space-y-6">

            {/* Step 1: Shipping Address */}
            <div className={cn(
              "bg-white rounded-xl md:rounded-2xl p-4 md:p-6 shadow-sm border-2 transition-all duration-300",
              currentStep === 1 ? "border-primary shadow-glow scale-[1.01]" : "border-primary/10 opacity-80"
            )}>
              <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
                <div className={cn(
                  "w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold text-base md:text-lg transition-colors flex-shrink-0",
                  currentStep === 1 ? "bg-gradient-primary text-white shadow-glow" : "bg-primary/20 text-primary"
                )}>
                  {currentStep > 1 ? <CheckCircle size={18} className="md:w-5 md:h-5" /> : '1'}
                </div>
                <h2 className="text-lg md:text-xl font-black flex items-center gap-2 text-primary">
                  <MapPin className="text-primary" size={18} className="md:w-5 md:h-5" />
                  Shipping Address
                </h2>
              </div>

              {currentStep === 1 && (
                <motion.form
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={handleAddressSubmit}
                  className="space-y-4"
                >
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>Address Line 1</label>
                      <input
                        type="text"
                        required
                        value={address.addressLine1}
                        onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })}
                        className={inputClass}
                        placeholder="House No, Building, Street"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Address Line 2 (Optional)</label>
                      <input
                        type="text"
                        value={address.addressLine2}
                        onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })}
                        className={inputClass}
                        placeholder="Apartment, Studio, Floor"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>City</label>
                        <input
                          type="text"
                          required
                          value={address.city}
                          onChange={(e) => setAddress({ ...address, city: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>State</label>
                        <input
                          type="text"
                          required
                          value={address.state}
                          onChange={(e) => setAddress({ ...address, state: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>Pincode</label>
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={address.pincode}
                          onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Country</label>
                        <input
                          type="text"
                          disabled
                          value={address.country}
                          className={cn(inputClass, "bg-gray-50 cursor-not-allowed")}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      type="submit"
                      className="px-6 md:px-8 py-2.5 md:py-3 bg-gradient-primary text-white font-black rounded-xl hover:shadow-glow-lg transition-all shadow-glow genz-button text-sm md:text-base"
                    >
                      Continue to Payment
                    </motion.button>
                  </div>
                </motion.form>
              )}
            </div>

            {/* Step 2: Payment */}
            <div className={cn(
              "bg-white rounded-xl md:rounded-2xl p-4 md:p-6 shadow-sm border-2 transition-all duration-300",
              currentStep === 2 ? "border-primary shadow-glow scale-[1.01]" : "border-primary/10 opacity-50"
            )}>
              <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
                <div className={cn(
                  "w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold text-base md:text-lg transition-colors flex-shrink-0",
                  currentStep === 2 ? "bg-gradient-primary text-white shadow-glow" : "bg-primary/20 text-primary"
                )}>
                  2
                </div>
                <h2 className="text-lg md:text-xl font-black flex items-center gap-2 text-primary">
                  <CreditCard className="text-primary" size={18} className="md:w-5 md:h-5" />
                  Payment Method
                </h2>
              </div>

              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="bg-primary/10 border-2 border-primary/30 rounded-xl p-3 md:p-4 flex items-start gap-3">
                    <AlertCircle className="text-primary shrink-0 mt-0.5" size={18} />
                    <div>
                      <p className="text-sm md:text-base text-primary font-bold">Secure Payment via Razorpay</p>
                      <p className="text-xs md:text-sm text-primary/80 mt-1">
                        You will be redirected to Razorpay's secure gateway to complete your purchase using Card, UPI, or Netbanking.
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
                    <button
                      onClick={() => setCurrentStep(1)}
                      className="text-text-secondary hover:text-primary font-bold text-sm md:text-base order-2 sm:order-1"
                    >
                      ← Back to Address
                    </button>
                    <motion.button
                      whileHover={{ scale: loading ? 1 : 1.05 }}
                      whileTap={{ scale: loading ? 1 : 0.95 }}
                      onClick={handlePlaceOrder}
                      disabled={loading}
                      className="px-6 md:px-8 py-2.5 md:py-3 bg-gradient-primary text-white font-black rounded-xl hover:shadow-glow-lg transition-all shadow-glow flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed genz-button text-sm md:text-base order-1 sm:order-2"
                    >
                      {loading ? (
                        <>Processing...</>
                      ) : (
                        <>Pay ₹{calculateTotal().toLocaleString()}</>
                      )}
                    </motion.button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Order Summary (Sticky) */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 md:top-24 space-y-4 md:space-y-6">
              <div className="bg-white rounded-xl md:rounded-2xl p-4 md:p-6 shadow-soft border-2 border-primary/10">
                <h3 className="text-lg md:text-xl font-black mb-4 md:mb-6 flex items-center gap-2 text-primary">
                  <Truck size={18} className="md:w-5 md:h-5" /> Order Summary
                </h3>

                {/* Cart Items Scrollable */}
                <div className="max-h-[200px] md:max-h-[300px] overflow-y-auto pr-2 space-y-3 md:space-y-4 mb-4 md:mb-6 custom-scrollbar">
                  {items.map((item) => (
                    <div key={item.cartItemId} className="flex gap-3 md:gap-4 items-center">
                      <div className="w-12 h-12 md:w-16 md:h-16 bg-primary/10 rounded-lg overflow-hidden shrink-0">
                        {item.variant?.product?.images?.[0]?.imageUrl ? (
                          <img
                            src={item.variant.product.images[0].imageUrl}
                            alt={item.variant.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-primary/20" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-xs md:text-sm line-clamp-1 text-primary">{item.variant?.product?.name}</h4>
                        <p className="text-xs text-text-secondary">
                          {item.variant?.color} / {item.variant?.size} • Qty: {item.quantity}
                        </p>
                      </div>
                      <div className="font-black text-xs md:text-sm text-primary">
                        ₹{((item.variant?.price || 0) * item.quantity).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coupon */}
                <div className="mb-4 md:mb-6">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Coupon Code"
                      value={couponCode}
                      onChange={(e) => {
                        setCouponCode(e.target.value.toUpperCase());
                        setCouponError('');
                        setCouponSuccess('');
                      }}
                      disabled={!!appliedCoupon}
                      className={cn(inputClass, "py-2 text-xs md:text-sm uppercase flex-1", appliedCoupon && "bg-primary/5")}
                    />
                    {appliedCoupon ? (
                      <button
                        className="px-3 md:px-4 py-2 bg-accent-red text-white rounded-xl text-xs md:text-sm font-black hover:bg-red-700 transition-all shadow-sm"
                        onClick={() => {
                          setCouponCode('');
                          setAppliedCoupon(null);
                          setDiscountAmount(0);
                          setCouponSuccess('');
                          setCouponError('');
                        }}
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        className="px-3 md:px-4 py-2 bg-gradient-primary text-white rounded-xl text-xs md:text-sm font-black hover:shadow-glow transition-all shadow-glow"
                        onClick={handleApplyCoupon}
                      >
                        Apply
                      </button>
                    )}
                  </div>
                  {couponError && <p className="text-accent-red text-xs mt-1 font-bold">{couponError}</p>}
                  {couponSuccess && <p className="text-accent-green text-xs mt-1 font-bold">{couponSuccess}</p>}
                </div>

                {/* Totals */}
                <div className="space-y-2 md:space-y-3 border-t-2 border-primary/20 pt-3 md:pt-4">
                  <div className="flex justify-between text-text-secondary text-sm md:text-base">
                    <span>Subtotal</span>
                    <span className="font-bold text-primary">₹{calculateSubtotal().toLocaleString()}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-accent-green text-sm md:text-base">
                      <span>Discount ({appliedCoupon})</span>
                      <span className="font-bold">-₹{discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-text-secondary text-sm md:text-base">
                    <span>Shipping</span>
                    <span className="text-accent-green font-bold">Free</span>
                  </div>
                  <div className="flex justify-between text-text-secondary text-sm md:text-base">
                    <span>Tax (GST included)</span>
                    <span>₹0.00</span>
                  </div>
                  <div className="flex justify-between text-lg md:text-xl font-black text-primary border-t-2 border-primary/20 pt-3 md:pt-4 mt-2">
                    <span>Total</span>
                    <span>₹{calculateTotal().toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs text-gray-400">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center">🔒</div>
                  <span>Secure SSL</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center">🛡️</div>
                  <span>Buyer Protection</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center">↩️</div>
                  <span>Easy Returns</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Checkout;

