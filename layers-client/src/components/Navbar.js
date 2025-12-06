import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { fetchCart } from '../store/slices/cartSlice';
import { isAdmin } from '../utils/roleUtils';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    dispatch(logout());
  };

  React.useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [isAuthenticated, dispatch]);

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-primary-royal">
              LAYERS
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-primary-royal">
              Home
            </Link>
            <div className="relative group">
              <Link to="/shop" className="text-gray-700 hover:text-primary-royal">
                Shop
              </Link>
              {/* Mega Menu - Simplified for now */}
            </div>
            {isAuthenticated ? (
              <>
                {isAdmin(user?.roles) && (
                  <Link to="/admin" className="text-gray-700 hover:text-primary-royal font-semibold">
                    Admin
                  </Link>
                )}
                <Link to="/orders" className="text-gray-700 hover:text-primary-royal">
                  Orders
                </Link>
                <Link
                  to="/cart"
                  className="relative text-gray-700 hover:text-primary-royal"
                >
                  Cart
                  {cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-accent-red text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cartItemCount}
                    </span>
                  )}
                </Link>
                <span className="text-gray-700">{user?.username}</span>
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-primary-royal"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-primary-royal">
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-primary-royal text-white px-4 py-2 rounded hover:bg-opacity-90"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-700 focus:outline-none"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4">
            <Link
              to="/"
              className="block py-2 text-gray-700 hover:text-primary-royal"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/shop"
              className="block py-2 text-gray-700 hover:text-primary-royal"
              onClick={() => setIsMenuOpen(false)}
            >
              Shop
            </Link>
            {isAuthenticated ? (
              <>
                {isAdmin(user?.roles) && (
                  <Link
                    to="/admin"
                    className="block py-2 text-gray-700 hover:text-primary-royal font-semibold"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  to="/orders"
                  className="block py-2 text-gray-700 hover:text-primary-royal"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Orders
                </Link>
                <Link
                  to="/cart"
                  className="block py-2 text-gray-700 hover:text-primary-royal"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Cart ({cartItemCount})
                </Link>
                <button
                  onClick={handleLogout}
                  className="block py-2 text-gray-700 hover:text-primary-royal w-full text-left"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block py-2 text-gray-700 hover:text-primary-royal"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="block py-2 text-gray-700 hover:text-primary-royal"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

