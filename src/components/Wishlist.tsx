import React, { useState, useEffect } from 'react';
import { Product, UserProfile } from '../types';
import { subscribeToProducts, subscribeToProfile, toggleFavorite } from '../lib/store';
import { auth } from '../lib/firebase';
import { Heart, Trash2, ShoppingCart, IndianRupee, PackageOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCurrency } from '../lib/CurrencyContext';

import { useLanguage } from '../lib/LanguageContext';

export const Wishlist: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const { formatPrice } = useCurrency();
  const { t } = useLanguage();

  useEffect(() => {
    const unsubP = subscribeToProducts(setProducts);
    const user = auth.currentUser;
    if (user) {
      const unsubProfile = subscribeToProfile(user.uid, setProfile);
      return () => { unsubP(); unsubProfile(); };
    }
  }, []);

  const favoriteProducts = products.filter(p => profile?.shoppingList.includes(p.id));

  const handleRemove = (pid: string) => {
    if (profile) toggleFavorite(profile.id, pid, false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{t('wishlist')}</h2>
        <p className="text-slate-500 dark:text-slate-400">Save items for later consideration</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence>
          {favoriteProducts.map(p => (
            <motion.div
              layout
              key={p.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between shadow-sm group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-xl flex items-center justify-center">
                  <Heart className="w-6 h-6 fill-current" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{p.name}</h4>
                  <p className="text-xs text-slate-400">{formatPrice(p.price)}/{p.unit}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleRemove(p.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors text-sm font-bold uppercase"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {favoriteProducts.length === 0 && (
          <div className="md:col-span-2 py-16 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
             <PackageOpen className="w-12 h-12 text-slate-100 dark:text-slate-800 mx-auto mb-4" />
             <p className="text-slate-400 italic">Your wishlist is empty</p>
          </div>
        )}
      </div>
    </div>
  );
};
