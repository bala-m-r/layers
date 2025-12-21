import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Package, Users, CreditCard, LogOut, Menu, X, Home } from 'lucide-react';
import { isAdmin } from '../utils/roleUtils';
import CategoryManagement from '../components/admin/CategoryManagement';
import ProductManagement from '../components/admin/ProductManagement';
import UserManagement from '../components/admin/UserManagement';
import PaymentManagement from '../components/admin/PaymentManagement';
import CouponManagement from '../components/admin/CouponManagement';
import BannerManagement from '../components/admin/BannerManagement';
import { cn } from '../utils/cn';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('categories');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!isAdmin(user?.roles)) {
      navigate('/');
      alert('Access denied. Admin privileges required.');
    }
  }, [isAuthenticated, user, navigate]);

  if (!isAuthenticated || !isAdmin(user?.roles)) return null;

  const menuItems = [
    { id: 'categories', label: 'Categories', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'coupons', label: 'Coupons', icon: CreditCard },
    { id: 'banners', label: 'Banners', icon: LayoutDashboard },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <motion.aside
        initial={{ width: 280 }}
        animate={{ width: isSidebarOpen ? 280 : 0 }}
        className="bg-primary-royal text-white h-screen fixed left-0 top-0 z-40 overflow-hidden shadow-xl"
      >
        <div className="p-6">
          <h1 className="text-3xl font-black mb-1 tracking-tighter">LAYERS</h1>
          <p className="text-primary-light text-xs font-bold tracking-widest uppercase opacity-70">Admin Panel</p>
        </div>

        <nav className="mt-6 px-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-200",
                  activeTab === item.id
                    ? "bg-white text-primary-royal font-bold shadow-soft"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-8 left-0 w-full px-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-3 w-full px-4 py-3 text-white/70 hover:text-white transition-colors"
          >
            <Home size={20} />
            <span>Back to Store</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className={cn(
        "flex-1 min-h-screen transition-all duration-300",
        isSidebarOpen ? "ml-[280px]" : "ml-0"
      )}>
        {/* Header */}
        <header className="bg-white h-20 px-8 flex items-center justify-between shadow-sm sticky top-0 z-30">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors"
          >
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="font-bold text-gray-800">{user?.username}</p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
            <div className="w-10 h-10 bg-primary-royal text-white rounded-full flex items-center justify-center font-bold">
              {user?.username?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="p-8">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 min-h-[calc(100vh-140px)]"
          >
            {activeTab === 'categories' && <CategoryManagement />}
            {activeTab === 'products' && <ProductManagement />}
            {activeTab === 'users' && <UserManagement />}
            {activeTab === 'payments' && <PaymentManagement />}
            {activeTab === 'coupons' && <CouponManagement />}
            {activeTab === 'banners' && <BannerManagement />}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;

