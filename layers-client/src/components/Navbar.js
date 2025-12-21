import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ShoppingCart, User, LogOut, Search } from "lucide-react";
import { logout } from "../store/slices/authSlice";
import { fetchCart } from "../store/slices/cartSlice";
import { isAdmin } from "../utils/roleUtils";
import { cn } from "../utils/cn"; // Ensure this utility exists!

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
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [isAuthenticated, dispatch]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  const handleLogout = () => {
    dispatch(logout());
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    ...(isAuthenticated ? [{ name: "Orders", path: "/orders" }] : []),
    ...(isAuthenticated && isAdmin(user?.roles)
      ? [{ name: "Admin", path: "/admin" }]
      : []),
  ];

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "fixed top-0 left-0 right-0 z-40 transition-all duration-500 border-b",
        "glass border-primary/20 py-4 shadow-soft"
      )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link
            to="/"
            className="z-50 group relative">
            <motion.span
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="text-3xl font-black tracking-tighter transition-all duration-300 font-horizon text-gradient">
              LAYERS
              <motion.span
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="text-primary font-bold text-4xl leading-3 inline-block transform translate-y-1">
                .
              </motion.span>
            </motion.span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-10">
            {navLinks.map((link, idx) => (
              <motion.div
                key={link.path}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 + 0.2 }}>
                <Link
                  to={link.path}
                  className="relative font-bold text-sm uppercase tracking-widest transition-all duration-300 group py-2 text-primary hover:text-primary-dark">
                  {link.name}
                  <motion.span
                    className="absolute bottom-0 left-0 h-0.5 bg-primary"
                    initial={{ width: 0 }}
                    whileHover={{ width: "100%" }}
                    transition={{ duration: 0.3 }}
                  />
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Icons & Actions */}
          <div className="hidden md:flex items-center space-x-6">
            <motion.button
              whileHover={{ scale: 1.2, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
              className="text-primary hover:text-primary-dark transition-colors duration-300">
              <Search
                size={22}
                strokeWidth={2.5}
              />
            </motion.button>

            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}>
              <Link
                to="/cart"
                className="relative text-primary hover:text-primary-dark transition-colors duration-300">
                <ShoppingCart
                  size={22}
                  strokeWidth={2.5}
                />
                <AnimatePresence>
                  {cartItemCount > 0 && (
                    <motion.span
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0, rotate: 180 }}
                      className="absolute -top-2 -right-2 bg-accent-red text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-glow ring-2 ring-white animate-pulse-glow">
                      {cartItemCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            </motion.div>

            {isAuthenticated ? (
              <div className="flex items-center space-x-4 border-l border-primary/20 pl-6">
                <span className="font-bold text-sm tracking-wide hidden lg:block text-primary">
                  Hi, {user?.username}
                </span>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 15 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleLogout}
                  className="text-primary hover:text-accent-red transition-colors duration-300"
                  title="Logout">
                  <LogOut size={20} />
                </motion.button>
              </div>
            ) : (
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}>
                <Link
                  to="/login"
                  className="px-6 py-2.5 rounded-full font-bold text-xs tracking-wider uppercase bg-gradient-primary text-white shadow-glow hover:shadow-glow-lg transition-all duration-300 genz-button">
                  Sign In
                </Link>
              </motion.div>
            )}
          </div>

          {/* Mobile Toggle */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden z-[120] relative text-primary p-2"
            aria-label="Toggle menu">
            {isMobileMenuOpen ? (
              <X
                size={28}
                className="text-primary"
              />
            ) : (
              <Menu
                size={28}
                className="text-primary"
              />
            )}
          </motion.button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence mode="wait">
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] md:hidden"
            />

            {/* Menu Panel - Full Screen on Mobile */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 h-screen w-full sm:w-96 bg-white z-[110] md:hidden shadow-2xl flex flex-col overflow-hidden"
              style={{ willChange: "transform" }}>
              {/* Header with Logo */}
              <div className="flex items-center justify-between p-5 border-b-2 border-primary/10 bg-gradient-to-r from-primary/5 to-transparent">
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-black tracking-tighter text-gradient font-horizon">
                    LAYERS
                    <span className="text-accent-red font-bold text-3xl leading-none inline-block transform translate-y-0.5">
                      .
                    </span>
                  </span>
                </div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors"
                  aria-label="Close menu">
                  <X
                    size={22}
                    className="text-primary"
                  />
                </motion.button>
              </div>

              {/* User Info (if authenticated) */}
              {isAuthenticated && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="px-5 py-4 border-b border-primary/10 bg-primary/5">
                  <p className="text-base font-black text-primary">
                    Hi, {user?.username}!
                  </p>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Welcome back
                  </p>
                </motion.div>
              )}

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto py-6 px-4">
                <nav className="space-y-1">
                  {navLinks.map((link, idx) => (
                    <motion.div
                      key={link.path}
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: idx * 0.08,
                        type: "spring",
                        stiffness: 200,
                        damping: 20,
                      }}>
                      <Link
                        to={link.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block px-5 py-4 rounded-2xl font-black text-lg text-primary hover:bg-gradient-primary hover:text-white transition-all duration-300 active:scale-95">
                        {link.name}
                      </Link>
                    </motion.div>
                  ))}
                </nav>
              </div>

              {/* Bottom Actions */}
              <div className="p-5 border-t-2 border-primary/10 bg-primary/5 space-y-3">
                {/* Cart Button */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}>
                  <Link
                    to="/cart"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between px-5 py-4 bg-white rounded-2xl border-2 border-primary/20 hover:border-primary hover:shadow-md transition-all active:scale-95">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-xl">
                        <ShoppingCart
                          size={22}
                          className="text-primary"
                        />
                      </div>
                      <div>
                        <span className="font-black text-primary block">
                          Shopping Cart
                        </span>
                        {cartItemCount > 0 && (
                          <span className="text-xs text-text-secondary">
                            {cartItemCount}{" "}
                            {cartItemCount === 1 ? "item" : "items"}
                          </span>
                        )}
                      </div>
                    </div>
                    {cartItemCount > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="bg-accent-red text-white text-sm font-black rounded-full h-7 w-7 flex items-center justify-center shadow-glow">
                        {cartItemCount}
                      </motion.span>
                    )}
                  </Link>
                </motion.div>

                {/* Auth Button */}
                {isAuthenticated ? (
                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-3 px-5 py-4 bg-white rounded-2xl border-2 border-accent-red/30 hover:border-accent-red hover:bg-accent-red/5 transition-all">
                    <LogOut
                      size={20}
                      className="text-accent-red"
                    />
                    <span className="font-black text-accent-red text-base">
                      Logout
                    </span>
                  </motion.button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}>
                    <Link
                      to="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full px-5 py-4 bg-gradient-primary text-white text-center rounded-2xl font-black shadow-glow hover:shadow-glow-lg transition-all genz-button active:scale-95">
                      Sign In
                    </Link>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
