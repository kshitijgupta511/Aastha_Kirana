import React, { useState, useEffect } from 'react';
import { Product, UserProfile } from '../types';
import { subscribeToProducts, subscribeToProfile, toggleFavorite, updateCart } from '../lib/store';
import { auth } from '../lib/firebase';
import { Search, Filter, ShoppingBasket, Heart, Package, Star, IndianRupee, Plus, ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProductDetails } from './ProductDetails';
import { useLanguage } from '../lib/LanguageContext';
import { useCurrency } from '../lib/CurrencyContext';
import { useSearchParams } from 'react-router-dom';

export const BrowseProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { t, language } = useLanguage();
  const { formatPrice } = useCurrency();

  useEffect(() => {
    const catFromUrl = searchParams.get('category');
    if (catFromUrl) setActiveCategory(catFromUrl);
  }, [searchParams]);

  const categories = [
    { id: 'All', key: 'cat_all' },
    { id: 'Grains', key: 'cat_grains' },
    { id: 'Cosmetic', key: 'cat_cosmetic' },
    { id: 'Spices', key: 'cat_spices' },
    { id: 'Edible Oil', key: 'cat_edible_oil' },
    { id: 'Snacks', key: 'cat_snacks' },
    { id: 'Other', key: 'cat_other' }
  ];

  useEffect(() => {
    const unsubP = subscribeToProducts(setProducts);
    const user = auth.currentUser;
    if (user) {
      const unsubProfile = subscribeToProfile(user.uid, setProfile);
      return () => { unsubP(); unsubProfile(); };
    }
    return unsubP;
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleToggleFav = (pid: string) => {
    if (!profile) return;
    const isFav = profile.shoppingList?.includes(pid) || false;
    toggleFavorite(profile.id, pid, !isFav);
  };

  const handleAddToCart = async (pid: string) => {
    if (!profile) return;
    const currentItem = profile.cart?.find(item => item.productId === pid);
    const currentQty = currentItem?.quantity || 0;
    await updateCart(profile.id, pid, currentQty + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">{t('store_title')}</h2>
          <p className="text-slate-500 dark:text-slate-400">{t('store_desc')}</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={t('search_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 transition-all shadow-sm"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                activeCategory === cat.id 
                  ? 'bg-green-600 text-white shadow-lg shadow-green-100 dark:shadow-none' 
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {t(cat.key)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <AnimatePresence>
          {filteredProducts.map(p => (
            <motion.div
              layout
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={() => setSelectedProduct(p)}
              className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-green-100 dark:hover:border-green-900/50 transition-all group cursor-pointer relative"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-full h-40 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-green-50 dark:group-hover:bg-green-900/20 transition-all overflow-hidden relative">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                  ) : (
                    <ShoppingBasket className="w-10 h-10 group-hover:scale-110 transition-transform" />
                  )}
                  {p.stock <= 0 && (
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center">
                      <span className="bg-white/90 text-slate-900 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{t('out_of_stock')}</span>
                    </div>
                  )}
                </div>
                <div className="absolute top-8 right-8 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {profile && (
                    <>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFav(p.id);
                      }}
                      className={`p-2 rounded-xl shadow-lg backdrop-blur-md transition-all ${
                        profile.shoppingList?.includes(p.id) 
                          ? 'bg-red-500 text-white' 
                          : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-200'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${profile.shoppingList?.includes(p.id) ? 'fill-current' : ''}`} />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(p.id);
                      }}
                      disabled={p.stock <= 0}
                      className="p-2 bg-green-500 text-white rounded-xl shadow-lg active:scale-95 disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    </>
                  )}
                </div>
              </div>
              
                <div className="space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-green-600">{p.category}</span>
                    <div className="flex items-center gap-0.5 ml-auto">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      <span className="text-[10px] font-black text-slate-400">4.5</span>
                    </div>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors leading-tight mb-4 truncate">{p.name}</h3>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mb-1">{p.unit}</div>
                    <div className="text-lg font-black font-mono text-slate-900 dark:text-white leading-none">
                      {formatPrice(p.price)}
                    </div>
                  </div>
                  
                  {profile && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(p.id);
                      }}
                      disabled={p.stock <= 0}
                      className="px-3 py-2 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-green-600 hover:text-white transition-all disabled:opacity-30 flex items-center gap-2"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Add
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredProducts.length === 0 && (
        <div className="py-20 text-center">
          <Package className="w-16 h-16 text-slate-100 mx-auto mb-4" />
          <h3 className="text-slate-400 text-lg font-medium italic font-sans">No items matched your search</h3>
        </div>
      )}

      <AnimatePresence>
        {selectedProduct && (
          <ProductDetails 
            product={selectedProduct} 
            onClose={() => setSelectedProduct(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};
