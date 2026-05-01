import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  LogOut, 
  Menu, 
  X,
  Store,
  Heart,
  ShoppingBag,
  Search,
  Sun,
  Moon,
  Coins,
  Globe,
  User
} from 'lucide-react';
import { ViewType, UserProfile } from '../types';
import { onAuthStateChanged } from 'firebase/auth';
import { logout, auth } from '../lib/firebase';
import { subscribeToProfile } from '../lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { NotificationCenter } from './NotificationCenter';
import { useTheme } from '../lib/ThemeContext';
import { useLanguage } from '../lib/LanguageContext';
import { useCurrency, currencies, CurrencyCode } from '../lib/CurrencyContext';
import { NavLink, useNavigate } from 'react-router-dom';

export const Sidebar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { activeCurrency, setCurrency } = useCurrency();
  const navigate = useNavigate();

  useEffect(() => {
    let unsub: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        unsub = subscribeToProfile(user.uid, setProfile);
      } else {
        if (unsub) {
          unsub();
          unsub = null;
        }
        setProfile(null);
      }
    });

    const handleOpenProfile = () => {
       navigate('/profile');
       setIsOpen(false);
    };
    window.addEventListener('open-profile', handleOpenProfile);

    return () => {
      unsubAuth();
      if (unsub) unsub();
      window.removeEventListener('open-profile', handleOpenProfile);
    };
  }, [navigate]);

  const adminItems = [
    { id: 'dashboard', path: '/dashboard', label_key: 'dashboard', icon: LayoutDashboard },
    { id: 'inventory', path: '/inventory', label_key: 'inventory', icon: Package },
    { id: 'orders', path: '/orders', label_key: 'orders', icon: ShoppingCart },
    { id: 'reports', path: '/reports', label_key: 'reports', icon: BarChart3 },
  ];

  const customerItems = [
    { id: 'home', path: '/', label_key: 'home', icon: Store },
    { id: 'browse', path: '/browse', label_key: 'browse', icon: Search },
    { id: 'cart', path: '/cart', label_key: 'cart', icon: ShoppingCart },
    { id: 'wishlist', path: '/wishlist', label_key: 'wishlist', icon: Heart },
    { id: 'my-orders', path: '/my-orders', label_key: 'my_orders', icon: ShoppingBag },
    { id: 'profile', path: '/profile', label_key: 'profile', icon: User },
    { id: 'currency-converter', path: '/currency-converter', label_key: 'currency_tool', icon: Coins },
  ];

  const menuItems = profile?.role === 'admin' ? adminItems : customerItems;

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-6">
      <div className="flex items-center gap-3 mb-10 px-2 lg:flex-col lg:items-start lg:gap-4">
        {profile?.photoURL ? (
          <img src={profile.photoURL} alt="Profile" className="w-12 h-12 rounded-2xl object-cover shadow-lg" />
        ) : (
          <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-200">
            <Store className="w-6 h-6" />
          </div>
        )}
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white leading-none">AsthaKirana</h1>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mt-1">
            {profile?.role === 'admin' ? 'Store Manager' : 'Shopper'}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.id}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${
                isActive 
                  ? 'bg-green-50 text-green-600 dark:bg-green-900/20 shadow-sm shadow-green-100 dark:shadow-none' 
                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              {t(item.label_key)}
              {item.id === 'cart' && profile?.cart && profile.cart.length > 0 && (
                <span className="ml-auto bg-green-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded-md min-w-[20px] text-center">
                  {profile.cart.length}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-5">
        {/* Global Currency Selector */}
        <div className="px-4">
          <div className="flex items-center gap-2 mb-2">
            <Globe className="w-3 h-3 text-slate-400" />
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              {t('select_currency')}
            </label>
          </div>
          <div className="grid grid-cols-5 gap-1 p-1 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800/50">
            {(Object.keys(currencies) as CurrencyCode[]).map(code => (
              <button
                key={code}
                onClick={() => setCurrency(code)}
                title={currencies[code].label}
                className={`py-1.5 rounded-md text-[10px] font-black transition-all ${
                  activeCurrency === code 
                    ? 'bg-white dark:bg-slate-700 text-amber-600 shadow-sm border border-slate-100 dark:border-slate-600' 
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        {/* Preferred Settings */}
        <div className="px-4 flex flex-col gap-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            {t('preferences')}
          </label>
          <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg shadow-sm border ${theme === 'light' ? 'bg-amber-50 border-amber-100' : 'bg-indigo-900/30 border-indigo-800/30'}`}>
                {theme === 'light' ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
              </div>
              <span className="text-[10px] font-black uppercase tracking-tight text-slate-500 dark:text-slate-400">
                {theme === 'light' ? t('light_mode') : t('dark_mode')}
              </span>
            </div>
            <button
              onClick={toggleTheme}
              className="relative w-9 h-5 bg-slate-200 dark:bg-slate-700 rounded-full transition-colors flex items-center px-1"
            >
              <motion.div
                layout
                className="w-3 h-3 bg-white dark:bg-indigo-400 rounded-full shadow-sm"
                animate={{ x: theme === 'dark' ? 16 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between px-4">
          <div className="flex-1 text-[10px] font-bold truncate text-slate-400">{profile?.email}</div>
          <button 
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            className="px-2 py-1.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase border border-slate-100 dark:border-slate-800"
            title="Switch Language"
          >
            {language === 'en' ? 'हिन्दी' : 'English'}
          </button>
        </div>

        <button
          onClick={logout}
          className="mx-4 flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-all font-semibold"
        >
          <LogOut className="w-5 h-5" />
          {t('logout')}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Nav Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 z-40">
        <div className="flex items-center gap-2">
           <Store className="w-5 h-5 text-green-600" />
           <span className="font-bold text-slate-900 dark:text-white">AsthaKirana</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500 text-xs font-black"
          >
            {language === 'en' ? 'HI' : 'EN'}
          </button>
          <button 
            onClick={toggleTheme}
            className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500"
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
          <NotificationCenter />
          <button onClick={() => setIsOpen(!isOpen)} className="p-2 hover:bg-slate-50 rounded-lg">
            {isOpen ? <X className="w-6 h-6 text-slate-600" /> : <Menu className="w-6 h-6 text-slate-600" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="lg:hidden fixed inset-0 z-50 pt-16"
          >
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
            <div className="relative w-64 h-full shadow-2xl">
              <SidebarContent />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block fixed top-0 left-0 bottom-0 w-64 z-30">
        <SidebarContent />
      </aside>

      {/* Desktop Top Header (for notifications) */}
      <header className="hidden lg:flex fixed top-0 left-64 right-0 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 items-center justify-end px-8 gap-4 z-20">
        <NotificationCenter />
      </header>
    </>
  );
};
