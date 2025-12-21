import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, MapPin, Truck, CheckCircle, AlertCircle } from 'lucide-react';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import { addressService } from '../services/addressService';
import { couponService } from '../services/couponService';
import { cn } from '../utils/cn';

const Checkout = () => {
  const navigate = useNavigate();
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
      alert('Please fill in all required address fields');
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
        name: 'LAYERS',
        description: `Order #${orderId}`,
        order_id: orderId,
        handler: async (response) => {
          try {
            await paymentService.verifyPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature
            );
            navigate('/orders');
          } catch (error) {
            alert('Payment verification failed: ' + (error.response?.data || error.message));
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
        alert('Razorpay SDK not loaded. Check internet connection.');
        setLoading(false);
        return;
      }

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response) {
        alert('Payment failed: ' + response.error.description);
        setLoading(false);
      });
      razorpay.open();
    } catch (error) {
      console.error(error);
      alert('Failed to process order: ' + (error.response?.data?.message || error.message));
      setLoading(false);
    }
  };

  // Input styles
  const inputClass = "w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-royal/20 focus:border-primary-royal transition-all duration-200";
  const labelClass = "block text-sm font-semibold text-text-secondary mb-1.5";

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {/* LEFT COLUMN: Steps */}
          <div className="lg:col-span-7 space-y-6">

            {/* Step 1: Shipping Address */}
            <div className={cn(
              "bg-white rounded-2xl p-6 shadow-sm transition-all duration-300",
              currentStep === 1 ? "ring-2 ring-primary-royal shadow-soft scale-[1.01]" : "opacity-80 grayscale-[0.5]"
            )}>
              <div className="flex items-center gap-4 mb-6">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-colors",
                  currentStep === 1 ? "bg-primary-royal text-white" : "bg-gray-100 text-gray-400 bg-green-100 text-green-600"
                )}>
                  {currentStep > 1 ? <CheckCircle size={20} /> : '1'}
                </div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <MapPin className="text-gray-400" size={20} />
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
                    <button
                      type="submit"
                      className="px-8 py-3 bg-primary-royal text-white font-bold rounded-lg hover:bg-primary-dark transition-colors shadow-lg shadow-primary-royal/20"
                    >
                      Continue to Payment
                    </button>
                  </div>
                </motion.form>
              )}
            </div>

            {/* Step 2: Payment */}
            <div className={cn(
              "bg-white rounded-2xl p-6 shadow-sm transition-all duration-300",
              currentStep === 2 ? "ring-2 ring-primary-royal shadow-soft scale-[1.01]" : "opacity-50"
            )}>
              <div className="flex items-center gap-4 mb-6">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-colors",
                  currentStep === 2 ? "bg-primary-royal text-white" : "bg-gray-100 text-gray-400"
                )}>
                  2
                </div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <CreditCard className="text-gray-400" size={20} />
                  Payment Method
                </h2>
              </div>

              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle className="text-primary-royal shrink-0 mt-0.5" size={20} />
                    <div>
                      <p className="text-sm text-blue-900 font-medium">Secure Payment via Razorpay</p>
                      <p className="text-xs text-blue-700 mt-1">
                        You will be redirected to Razorpay's secure gateway to complete your purchase using Card, UPI, or Netbanking.
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 flex justify-between items-center">
                    <button
                      onClick={() => setCurrentStep(1)}
                      className="text-gray-500 hover:text-gray-800 font-medium text-sm"
                    >
                      Back to Address
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      disabled={loading}
                      className="px-8 py-3 bg-primary-royal text-white font-bold rounded-lg hover:bg-primary-dark transition-all shadow-lg shadow-primary-royal/20 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>Processing...</>
                      ) : (
                        <>Pay ₹{calculateTotal().toLocaleString()}</>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Order Summary (Sticky) */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-soft">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Truck size={20} /> Order Summary
                </h3>

                {/* Cart Items Scrollable */}
                <div className="max-h-[300px] overflow-y-auto pr-2 space-y-4 mb-6 custom-scrollbar">
                  {items.map((item) => (
                    <div key={item.cartItemId} className="flex gap-4 items-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden shrink-0">
                        {item.variant?.product?.images?.[0]?.imageUrl ? (
                          <img
                            src={item.variant.product.images[0].imageUrl}
                            alt={item.variant.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm line-clamp-1">{item.variant?.product?.name}</h4>
                        <p className="text-xs text-gray-500">
                          {item.variant?.color} / {item.variant?.size} • Qty: {item.quantity}
                        </p>
                      </div>
                      <div className="font-bold text-sm">
                        ₹{((item.variant?.price || 0) * item.quantity).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coupon */}
                <div className="mb-6">
                  <div className="flex gap-2">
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
                      className={cn(inputClass, "py-2 text-sm uppercase", appliedCoupon && "bg-gray-50")}
                    />
                    {appliedCoupon ? (
                      <button
                        className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700 transition-colors"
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
                        className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-bold hover:bg-black transition-colors"
                        onClick={handleApplyCoupon}
                      >
                        Apply
                      </button>
                    )}
                  </div>
                  {couponError && <p className="text-red-600 text-xs mt-1">{couponError}</p>}
                  {couponSuccess && <p className="text-green-600 text-xs mt-1">{couponSuccess}</p>}
                </div>

                {/* Totals */}
                <div className="space-y-3 border-t pt-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{calculateSubtotal().toLocaleString()}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({appliedCoupon})</span>
                      <span className="font-medium">-₹{discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className="text-green-600 font-medium">Free</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Tax (GST included)</span>
                    <span>₹0.00</span>
                  </div>
                  <div className="flex justify-between text-xl font-black text-primary-royal border-t pt-4 mt-2">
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

