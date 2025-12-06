import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import { addressService } from '../services/addressService';
import Button from '../components/Button';

const Checkout = () => {
  const navigate = useNavigate();
  const { items } = useSelector((state) => state.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [address, setAddress] = useState({
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
    if (items.length === 0) {
      navigate('/cart');
    }
  }, [isAuthenticated, items, navigate]);

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      const price = item.variant?.price || 0;
      const quantity = item.quantity || 0;
      return sum + (price * quantity);
    }, 0);
  };

  const handlePlaceOrder = async () => {
    if (!address.addressLine1 || !address.city || !address.state || !address.pincode) {
      alert('Please fill in all address fields');
      return;
    }

    setLoading(true);
    try {
      // Create address first
      const addressResponse = await addressService.createAddress(address);
      const addressId = addressResponse.addressId;

      const orderResponse = await orderService.createOrder(addressId, couponCode || null);
      const { orderId, amount } = orderResponse;

      // Initialize Razorpay
      // Amount is already in paise from backend
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'your-razorpay-key-id',
        amount: typeof amount === 'string' ? parseInt(amount) : amount,
        currency: 'INR',
        name: 'Layers',
        description: 'Order Payment',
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
          name: 'Customer',
          email: 'customer@example.com',
          contact: '9999999999',
        },
        theme: {
          color: '#E6E2C5',
        },
        modal: {
          ondismiss: function() {
            alert('Payment cancelled');
          }
        }
      };

      if (!window.Razorpay) {
        alert('Razorpay SDK not loaded. Please check if the script is included.');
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
      alert('Failed to create order: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-bold mb-4">Shipping Address</h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Address Line 1"
              value={address.addressLine1}
              onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Address Line 2"
              value={address.addressLine2}
              onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="City"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                className="w-full border rounded px-3 py-2"
              />
              <input
                type="text"
                placeholder="State"
                value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <input
              type="text"
              placeholder="Pincode"
              value={address.pincode}
              onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
              className="w-full border rounded px-3 py-2"
              maxLength={6}
            />
          </div>

          <h2 className="text-xl font-bold mb-4 mt-8">Coupon Code</h2>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="flex-1 border rounded px-3 py-2"
            />
            <Button variant="outline">Apply</Button>
          </div>
        </div>

        <div>
          <div className="bg-background-bone p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            <div className="space-y-2 mb-4">
              {items.map((item) => (
                <div key={item.cartItemId} className="flex justify-between">
                  <span>
                    {item.variant?.product?.name} x {item.quantity}
                  </span>
                  <span>₹{((item.variant?.price || 0) * (item.quantity || 0)).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>₹{calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>
            <Button
              variant="primary"
              className="w-full"
              onClick={handlePlaceOrder}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Place Order'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

