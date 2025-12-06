import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchCart, removeFromCart } from '../store/slices/cartSlice';
import { cartService } from '../services/cartService';
import Button from '../components/Button';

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
      dispatch(removeFromCart(cartItemId));
    } else {
      try {
        await cartService.updateCartItemQuantity(cartItemId, newQuantity);
        dispatch(fetchCart());
      } catch (error) {
        alert('Failed to update quantity');
      }
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
          <Link to="/shop">
            <Button variant="primary">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {items.map((item) => (
            <div key={item.cartItemId} className="flex gap-4 mb-6 p-4 border rounded-lg">
              <img
                src={item.variant?.product?.images?.[0]?.imageUrl || '/placeholder-image.jpg'}
                alt={item.variant?.product?.name}
                className="w-24 h-24 object-cover rounded"
              />
              <div className="flex-1">
                <Link to={`/product/${item.variant?.product?.productId}`}>
                  <h3 className="font-semibold text-lg hover:text-primary-royal">
                    {item.variant?.product?.name}
                  </h3>
                </Link>
                <p className="text-gray-600">
                  Size: {item.variant?.size} | Color: {item.variant?.color}
                </p>
                <p className="text-lg font-bold text-primary-royal mt-2">
                  ₹{((item.variant?.price || 0) * (item.quantity || 0)).toFixed(2)}
                </p>
              </div>
              <div className="flex flex-col items-end justify-between">
                <button
                  onClick={async () => {
                    try {
                      await dispatch(removeFromCart(item.cartItemId)).unwrap();
                    } catch (error) {
                      alert('Failed to remove item: ' + (error.message || 'Unknown error'));
                    }
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleQuantityChange(item.cartItemId, item.quantity - 1)}
                    className="px-3 py-1 border rounded"
                  >
                    -
                  </button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(item.cartItemId, item.quantity + 1)}
                    className="px-3 py-1 border rounded"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="lg:col-span-1">
          <div className="bg-background-bone p-6 rounded-lg sticky top-20">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{calculateTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>₹{calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>
            <Button
              variant="primary"
              className="w-full mb-4"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </Button>
            <Link to="/shop">
              <Button variant="outline" className="w-full">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

