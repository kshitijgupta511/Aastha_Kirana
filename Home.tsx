import React, { useState, useEffect } from 'react';
import { ShoppingBasket, ShieldCheck, Truck, Zap, ArrowRight, Star, ShoppingCart, Download, Store } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Product } from '../types';
import { subscribeToProducts } from '../lib/store';
import { useCurrency } from '../lib/CurrencyContext';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const { formatPrice } = useCurrency();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    const unsub = subscribeToProducts((products) => {
      setFeaturedProducts(products.slice(0, 4));
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      unsub();
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setDeferredPrompt(null);
  };

  const features = [
    { icon: Zap, title: 'Instant Delivery', desc: 'Get your groceries within 30 minutes in select areas.' },
    { icon: ShieldCheck, title: 'Safe & Secure', desc: 'Secure payments and quality checked products.' },
    { icon: Truck, title: 'Free Shipping', desc: 'On orders above ₹499. No hidden charges.' }
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[600px] rounded-[40px] overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/40 to-transparent z-10" />
        <img 
          src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200" 
          alt="Fresh Produce" 
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
        />
        <div className="relative z-20 h-full flex flex-col justify-center px-12 space-y-6 max-w-2xl">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/20 backdrop-blur-md rounded-full border border-green-500/30 text-green-400 text-xs font-black uppercase tracking-widest"
          >
            <Star className="w-3 h-3 fill-current" />
            Voted #1 Supermarket in 2026
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-7xl font-black text-white leading-none tracking-tighter"
          >
            Freshly <br />
            <span className="text-green-500">Harvested</span> <br />
            Daily.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-300 text-lg font-medium leading-relaxed"
          >
            Connecting local farmers directly to your kitchen. No middleman, just pure organic goodness delivered in under 30 minutes.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-4"
          >
            <button 
              onClick={() => navigate('/browse')}
              className="px-10 py-5 bg-green-600 hover:bg-green-700 text-white font-black rounded-2xl shadow-2xl shadow-green-900/40 hover:-translate-y-1 transition-all flex items-center gap-3 group"
            >
              Shop Essentials
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => navigate('/wishlist')}
              className="px-10 py-5 bg-white/10 backdrop-blur-md border border-white/20 text-white font-black rounded-2xl hover:bg-white hover:text-slate-900 transition-all"
            >
              My Wishlist
            </button>
          </motion.div>
        </div>

        {/* Floating Stat Card */}
        <div className="absolute bottom-12 right-12 z-20 hidden lg:block">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-3xl space-y-2">
            <div className="text-3xl font-black text-white font-mono">1.2M+</div>
            <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Happy Customers</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
        {features.map((f, i) => (
          <div key={i} className="p-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl group hover:border-green-500 transition-all">
            <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-green-600 group-hover:text-white transition-all mb-6">
              <f.icon className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">{f.title}</h3>
            <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="space-y-8 px-4">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Deals of the Day</h2>
            <button 
              onClick={() => navigate('/browse')}
              className="text-green-600 font-black uppercase text-xs tracking-widest hover:underline flex items-center gap-2"
            >
              View All Deals <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((p) => (
              <div 
                key={p.id}
                onClick={() => navigate('/browse')}
                className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all cursor-pointer group"
              >
                <div className="aspect-square bg-slate-50 dark:bg-slate-800 rounded-2xl mb-4 overflow-hidden relative">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <ShoppingBasket className="w-10 h-10" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-widest shadow-lg">
                    Sale
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] font-black text-green-600 uppercase tracking-widest">{p.category}</div>
                  <h4 className="font-bold text-slate-900 dark:text-white truncate">{p.name}</h4>
                  <div className="flex items-center justify-between pt-2">
                    <div className="text-lg font-black text-slate-900 dark:text-white font-mono">{formatPrice(p.price)}</div>
                    <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-green-600 group-hover:text-white transition-all">
                      <ShoppingCart className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Categories Grid (Amazon/Flipkart Style) */}
      <section className="space-y-8">
        <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase px-4">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-4">
          {[
            { name: 'Fruits & Veggies', icon: '🍎', color: 'bg-red-50 dark:bg-red-900/10' },
            { name: 'Dairy & Eggs', icon: '🥛', color: 'bg-blue-50 dark:bg-blue-900/10' },
            { name: 'Grains', icon: '🌾', color: 'bg-amber-50 dark:bg-amber-900/10' },
            { name: 'Organic Snacks', icon: '🥨', color: 'bg-green-50 dark:bg-green-900/10' }
          ].map((cat, i) => (
            <button 
              key={i}
              onClick={() => navigate(`/browse?category=${cat.name}`)}
              className={`${cat.color} p-10 rounded-[32px] text-center space-y-4 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all group`}
            >
              <div className="text-5xl group-hover:scale-110 transition-transform">{cat.icon}</div>
              <div className="font-bold text-slate-900 dark:text-white">{cat.name}</div>
            </button>
          ))}
        </div>
      </section>

      {/* App Download Promo */}
      <section className="px-4">
        <div className="bg-green-600 rounded-[40px] p-8 md:p-16 flex flex-col md:flex-row items-center gap-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-green-500 rounded-full blur-3xl opacity-20 -mr-32 -mt-32" />
          <div className="flex-1 space-y-6 relative z-10 text-center md:text-left">
            <h2 className="text-4xl md:text-6xl font-black text-white leading-tight">Install AsthaKirana <br /> on your Mobile</h2>
            <p className="text-green-100 text-lg font-medium">Get a smoother experience, instant notifications, and exclusive app-only deals. No App Store needed!</p>
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
              {deferredPrompt ? (
                <button 
                  onClick={handleInstall}
                  className="px-10 py-5 bg-white text-green-700 font-black rounded-2xl shadow-xl hover:-translate-y-1 transition-all flex items-center gap-3"
                >
                  <Download className="w-5 h-5 font-black" />
                  Install App Now
                </button>
              ) : (
                <div className="px-8 py-4 bg-green-700/50 backdrop-blur-md rounded-2xl text-green-50 text-sm font-bold border border-green-500/30">
                  App is already installed or supported in your browser menu.
                </div>
              )}
              <div className="flex -space-x-4">
                 {[1,2,3,4].map(i => (
                   <img key={i} src={`https://i.pravatar.cc/100?u=${i}`} alt="user" className="w-12 h-12 rounded-full border-4 border-green-600 shadow-xl" />
                 ))}
                 <div className="w-12 h-12 rounded-full border-4 border-green-600 bg-white flex items-center justify-center text-green-600 text-xs font-black">+4k</div>
              </div>
            </div>
          </div>
          <div className="w-full md:w-1/3 relative z-10">
             <div className="bg-slate-900 rounded-[48px] p-4 border-[8px] border-slate-800 shadow-2xl aspect-[9/16] max-w-[280px] mx-auto transform rotate-6 hover:rotate-0 transition-transform duration-500 overflow-hidden">
                <div className="w-full h-full bg-slate-800 rounded-[32px] p-4 flex flex-col items-center justify-center space-y-4">
                   <Store className="w-12 h-12 text-green-500" />
                   <div className="w-full h-2 bg-slate-700 rounded-full" />
                   <div className="w-2/3 h-2 bg-slate-700 rounded-full" />
                   <div className="grid grid-cols-2 gap-2 w-full pt-4">
                      <div className="aspect-square bg-slate-700 rounded-lg" />
                      <div className="aspect-square bg-slate-700 rounded-lg" />
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>
    </div>
  );
};
