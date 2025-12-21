import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useToast } from "../contexts/ToastContext";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Users,
  CreditCard,
  LogOut,
  Menu,
  X,
  Home,
} from "lucide-react";
import { isAdmin } from "../utils/roleUtils";
import CategoryManagement from "../components/admin/CategoryManagement";
import ProductManagement from "../components/admin/ProductManagement";
import UserManagement from "../components/admin/UserManagement";
import PaymentManagement from "../components/admin/PaymentManagement";
import CouponManagement from "../components/admin/CouponManagement";
import BannerManagement from "../components/admin/BannerManagement";
import { cn } from "../utils/cn";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("categories");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!isAdmin(user?.roles)) {
      navigate("/");
      showToast("Access denied. Admin privileges required.", "error");
    }
  }, [isAuthenticated, user, navigate]);

  // Mobile-first: sidebar closed on mobile by default
  React.useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setIsSidebarOpen(true); // Always open on desktop
      }
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  if (!isAuthenticated || !isAdmin(user?.roles)) return null;

  const menuItems = [
    { id: "categories", label: "Categories", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "users", label: "Users", icon: Users },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "coupons", label: "Coupons", icon: CreditCard },
    { id: "banners", label: "Banners", icon: LayoutDashboard },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isSidebarOpen ? 0 : (isMobile ? "-100%" : 0) }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className={cn(
          "bg-gradient-primary text-white h-screen fixed md:relative left-0 top-0 z-50 md:z-40 w-64 md:w-64 overflow-y-auto shadow-xl"
        )}>
        <div className="p-4 md:p-6">
          <h1 className="text-2xl md:text-3xl font-black mb-1 tracking-tighter text-white font-horizon">
            LAYERS
          </h1>
          {/* <p className="text-white/80 text-xs font-bold tracking-widest uppercase">Admin Panel</p> */}
        </div>

        <nav className="mt-4 md:mt-6 px-2 md:px-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (isMobile) {
                    setIsSidebarOpen(false);
                  }
                }}
                className={cn(
                  "flex items-center gap-3 w-full px-3 md:px-4 py-2.5 md:py-3 rounded-xl transition-all duration-200 text-sm md:text-base",
                  activeTab === item.id
                    ? "bg-white text-primary font-bold shadow-lg"
                    : "text-white/90 hover:bg-white/20 hover:text-white"
                )}>
                <Icon
                  size={18}
                  className="flex-shrink-0"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-4 md:bottom-8 left-0 w-full px-2 md:px-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3 w-full px-3 md:px-4 py-2.5 md:py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all">
            <Home
              size={18}
              className="flex-shrink-0"
            />
            <span className="text-sm md:text-base">Back to Store</span>
          </button>
        </div>
      </motion.aside>

      {/* Mobile Overlay */}
      {isSidebarOpen && isMobile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 min-h-screen w-full md:w-auto">
        {/* Header */}
        <header className="bg-white h-16 md:h-20 px-4 md:px-8 flex items-center justify-between shadow-sm sticky top-0 z-30">
          <div className="flex items-center gap-3 md:gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-primary/10 rounded-lg text-primary transition-colors"
              aria-label="Toggle menu">
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            {/* Mobile: Show current section name */}
            {isMobile && (
              <div>
                <p className="font-bold text-primary text-sm">
                  {menuItems.find(item => item.id === activeTab)?.label || 'Admin'}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <div className="text-right hidden sm:block">
              <p className="font-bold text-primary text-sm md:text-base">
                {user?.username}
              </p>
              <p className="text-xs text-text-secondary">Administrator</p>
            </div>
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-primary text-white rounded-full flex items-center justify-center font-bold text-sm md:text-base">
              {user?.username?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="p-4 md:p-6 lg:p-8">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl md:rounded-3xl p-4 md:p-6 lg:p-8 shadow-sm border border-primary/10 min-h-[calc(100vh-120px)] md:min-h-[calc(100vh-140px)]">
            {activeTab === "categories" && <CategoryManagement />}
            {activeTab === "products" && <ProductManagement />}
            {activeTab === "users" && <UserManagement />}
            {activeTab === "payments" && <PaymentManagement />}
            {activeTab === "coupons" && <CouponManagement />}
            {activeTab === "banners" && <BannerManagement />}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
