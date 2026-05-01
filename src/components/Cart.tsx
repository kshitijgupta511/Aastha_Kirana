import React, { useState, useEffect } from 'react';
import { Product, UserProfile, OrderItem } from '../types';
import { subscribeToProducts, subscribeToProfile, updateCart, clearCart, placeOrder } from '../lib/store';
import { auth } from '../lib/firebase';
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, ArrowRight, PackageOpen, Info, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCurrency } from '../lib/CurrencyContext';
import { useLanguage } from '../lib/LanguageContext';
import { useNavigate } from 'react-router-dom';

export const Cart: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const { formatPrice } = useCurrency();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    const unsubP = subscribeToProducts(setProducts);
    const user = auth.currentUser;
    let unsubU: any;
    if (user) {
      unsubU = subscribeToProfile(user.uid, setProfile);
    }
    return () => {
      unsubP();
      if (unsubU) unsubU();
    };
  }, []);

  const cartItems = profile?.cart || [];
  
  const detailedItems = cartItems.map(item => {
    const product = products.find(p => p.id === item.productId);
    return { ...item, product };
  }).filter(item => item.product);

  const totalAmount = detailedItems.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0);

  const handleUpdateQuantity = async (productId: string, delta: number) => {
    if (!profile) return;
    const item = cartItems.find(i => i.productId === productId);
    if (!item) return;
    await updateCart(profile.id, productId, item.quantity + delta);
  };

  const handleRemove = async (productId: string) => {
    if (!profile) return;
    await updateCart(profile.id, productId, 0);
  };

  const handleCheckout = async () => {
    if (!profile || detailedItems.length === 0) return;
    setIsCheckingOut(true);
    
    const orderItems: OrderItem[] = detailedItems.map(item => ({
      productId: item.productId,
      name: item.product!.name,
      quantity: item.quantity,
      price: item.product!.price
    }));

    try {
      await placeOrder({
        userId: profile.id,
        items: orderItems,
        totalAmount,
        customerName: profile.email.split('@')[0], // Simplified
        customerPhone: '', // Needs profile update eventually
        status: 'pending'
      });
      alert('Order placed successfully!');
    } catch (error) {
      console.error(error);
      alert('Failed to place order.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/browse')}
            className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-green-600 rounded-2xl shadow-sm transition-all active:scale-95 group"
          >
            <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          </button>
          <div className="p-3 bg-green-100 dark:bg-green-900/20 text-green-600 rounded-2xl shadow-sm">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {t('cart')}
            </h2>
            <p className="text-slate-500 dark:text-slate-400">Review your chosen essentials</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="md:col-span-2 space-y-4">
          <AnimatePresence mode="popLayout">
            {detailedItems.map((item) => (
              <motion.div
                key={item.productId}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center gap-4 shadow-sm group hover:border-green-200 transition-colors"
              >
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden flex-shrink-0">
                  {item.product?.imageUrl ? (
                    <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <Info className="w-6 h-6" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-900 dark:text-white truncate">{item.product?.name}</h4>
                  <p className="text-xs text-slate-400 font-medium mb-2">{item.product?.category}</p>
                  <div className="text-sm font-black text-slate-900 dark:text-white font-mono">
                    {formatPrice(item.product?.price || 0)}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="flex items-center bg-slate-50 dark:bg-slate-800 rounded-xl p-1 gap-1">
                    <button 
                      onClick={() => handleUpdateQuantity(item.productId, -1)}
                      className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-500 transition-colors shadow-sm"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center font-bold text-slate-700 dark:text-slate-300 text-sm">{item.quantity}</span>
                    <button 
                      onClick={() => handleUpdateQuantity(item.productId, 1)}
                      className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-500 transition-colors shadow-sm"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <button 
                    onClick={() => handleRemove(item.productId)}
                    className="text-[10px] font-black text-slate-400 hover:text-red-600 transition-colors uppercase tracking-widest"
                  >
                    Remove Item
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {detailedItems.length === 0 && (
            <div className="py-20 text-center bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
              <PackageOpen className="w-16 h-16 text-slate-200 dark:text-slate-800 mx-auto mb-4" />
              <p className="text-slate-400 font-bold italic">Your shopping cart is currently empty</p>
              <button 
                className="mt-4 text-green-600 font-black uppercase text-xs tracking-widest hover:underline"
                onClick={() => navigate('/browse')}
              >
                Go Shop Essentials
              </button>
            </div>
          )}
        </div>

        {/* Summary Card */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 sticky top-8">
            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter">Order Summary</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between text-sm font-medium text-slate-500">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatPrice(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-sm font-medium text-slate-500">
                <span>Shipping</span>
                <span className="text-green-600 font-bold uppercase text-[10px] tracking-widest">Free</span>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <span className="font-bold text-slate-900 dark:text-white">Total</span>
                <span className="text-2xl font-black text-green-600 font-mono italic">
                  {formatPrice(totalAmount)}
                </span>
              </div>
            </div>

            <button
              disabled={detailedItems.length === 0 || isCheckingOut}
              onClick={handleCheckout}
              className="w-full py-4 bg-green-600 disabled:bg-slate-200 disabled:dark:bg-slate-800 text-white font-black rounded-2xl shadow-lg shadow-green-100 dark:shadow-none hover:bg-green-700 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 group"
            >
              {isCheckingOut ? (
                'Processing...'
              ) : (
                <>
                  Review & Checkout
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-slate-400 mt-1" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Pay on Delivery</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed font-medium">Cash and UPI accepted at your doorstep by our trusted local courier.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
