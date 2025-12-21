import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ShoppingCart, User, LogOut, Search } from 'lucide-react';
import { logout } from '../store/slices/authSlice';
import { fetchCart } from '../store/slices/cartSlice';
import { isAdmin } from '../utils/roleUtils';
import { cn } from '../utils/cn'; // Ensure this utility exists!

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const location = useLocation();

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [isAuthenticated, dispatch]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const handleLogout = () => {
    dispatch(logout());
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    ...(isAuthenticated ? [{ name: 'Orders', path: '/orders' }] : []),
    ...(isAuthenticated && isAdmin(user?.roles) ? [{ name: 'Admin', path: '/admin' }] : []),
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b',
        // isScrolled
          // ? 
          'bg-white/90 backdrop-blur-xl border-gray-100 py-3 shadow-soft'
          // : 'bg-transparent border-transparent py-6'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="z-50 group relative">
            <span className={cn(
              "text-3xl font-black tracking-tighter transition-colors duration-300 font-display",
              isScrolled || isMobileMenuOpen ? "text-text-primary" : "text-text-primary md:text-white"
            )}>
              LAYERS
              <span className="text-accent-red font-bold text-4xl leading-3 inline-block transform translate-y-1 group-hover:animate-bounce">.</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-10">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "relative font-medium text-sm uppercase tracking-widest transition-colors duration-200 group py-2",
                  isScrolled ? "text-text-secondary hover:text-primary-royal" : "text-white/80 hover:text-white"
                )}
              >
                {link.name}
                <span className={cn(
                  "absolute bottom-0 left-0 w-0 h-0.5 transition-all duration-300 group-hover:w-full ease-out",
                  isScrolled ? "bg-primary-royal" : "bg-white"
                )} />
              </Link>
            ))}
          </div>

          {/* Icons & Actions */}
          <div className="hidden md:flex items-center space-x-6">
            <button className={cn(
              "transition-colors duration-200 hover:scale-110 transform active:scale-95",
              isScrolled ? "text-text-primary hover:text-primary-royal" : "text-white hover:text-white/80"
            )}>
              <Search size={22} strokeWidth={2} />
            </button>

            <Link
              to="/cart"
              className={cn(
                "relative transition-colors duration-200 hover:scale-110 transform active:scale-95",
                isScrolled ? "text-text-primary hover:text-primary-royal" : "text-white hover:text-white/80"
              )}
            >
              <ShoppingCart size={22} strokeWidth={2} />
              <AnimatePresence>
                {cartItemCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-2 -right-2 bg-accent-red text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-md ring-2 ring-white"
                  >
                    {cartItemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            {isAuthenticated ? (
              <div className={cn(
                "flex items-center space-x-4 border-l pl-6 transition-colors duration-300",
                isScrolled ? "border-gray-200" : "border-white/20"
              )}>
                <span className={cn(
                  "font-medium text-sm tracking-wide hidden lg:block",
                  isScrolled ? "text-text-primary" : "text-white"
                )}>
                  Hi, {user?.username}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-text-muted hover:text-accent-red transition-colors duration-300"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className={cn(
                  "px-6 py-2.5 rounded-full font-bold text-xs tracking-wider uppercase transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0",
                  isScrolled
                    ? "bg-primary-royal text-white hover:bg-primary-dark shadow-primary-royal/20"
                    : "bg-white text-primary-royal hover:bg-white/90 shadow-black/10"
                )}
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden z-50 text-current p-2"
          >
            {isMobileMenuOpen ? (
              <X size={28} className="text-text-primary" />
            ) : (
              <Menu size={28} className={isScrolled ? "text-text-primary" : "text-white"} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, clipPath: "circle(0% at 100% 0%)" }}
            animate={{ opacity: 1, clipPath: "circle(150% at 100% 0%)" }}
            exit={{ opacity: 0, clipPath: "circle(0% at 100% 0%)" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 bg-white z-40 md:hidden flex flex-col justify-center items-center space-y-8"
          >
            {navLinks.map((link, idx) => (
              <motion.div
                key={link.path}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + idx * 0.1 }}
              >
                <Link
                  to={link.path}
                  className="text-4xl font-black text-text-primary hover:text-primary-royal transition-colors font-display tracking-tight"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              </motion.div>
            ))}

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex gap-6 mt-12"
            >
              <Link to="/cart" onClick={() => setIsMobileMenuOpen(false)} className="relative p-4 bg-background-subtle rounded-full hover:bg-primary-light/50 transition-colors">
                <ShoppingCart size={28} className="text-text-primary" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent-red text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center ring-2 ring-white">
                    {cartItemCount}
                  </span>
                )}
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-10 py-4 bg-primary-royal text-white text-lg rounded-full font-bold shadow-soft hover:scale-105 transition-transform"
                >
                  Sign In
                </Link>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;

