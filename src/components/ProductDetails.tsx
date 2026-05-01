import React, { useState, useEffect } from 'react';
import { Product, Review, UserProfile, PriceAlert } from '../types';
import { subscribeToReviews, addReview, subscribeToProfile, setPriceAlert, removePriceAlert, subscribeToUserPriceAlerts, toggleFavorite, updateCart } from '../lib/store';
import { auth, db } from '../lib/firebase';
import { Heart, X, Star, MessageSquare, Send, User, Calendar, Bell, BellOff, IndianRupee, ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../lib/LanguageContext';
import { useCurrency } from '../lib/CurrencyContext';

interface ProductDetailsProps {
  product: Product;
  onClose: () => void;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({ product, onClose }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t, language } = useLanguage();
  const { formatPrice } = useCurrency();
  
  // Price Alert state
  const [userAlerts, setUserAlerts] = useState<PriceAlert[]>([]);
  const [threshold, setThreshold] = useState(product.price);
  const [isSettingAlert, setIsSettingAlert] = useState(false);

  useEffect(() => {
    const unsubReviews = subscribeToReviews(product.id, setReviews);
    const user = auth.currentUser;
    if (user) {
      const unsubProfile = subscribeToProfile(user.uid, setProfile);
      const unsubAlerts = subscribeToUserPriceAlerts(user.uid, setUserAlerts);
      return () => { 
        unsubReviews(); 
        unsubProfile(); 
        unsubAlerts();
      };
    }
    return unsubReviews;
  }, [product.id]);

  const isInWishlist = profile?.shoppingList.includes(product.id) || false;

  const handleToggleWishlist = async () => {
    if (!profile) return;
    await toggleFavorite(profile.id, product.id, !isInWishlist);
  };

  const handleAddToCart = async () => {
    if (!profile) return;
    const currentItem = profile.cart?.find(item => item.productId === product.id);
    const currentQty = currentItem?.quantity || 0;
    await updateCart(profile.id, product.id, currentQty + 1);
  };

  const currentAlert = userAlerts.find(a => a.productId === product.id);

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const handleSetAlert = async () => {
    if (!auth.currentUser) return;
    await setPriceAlert({
      productId: product.id,
      userId: auth.currentUser.uid,
      threshold: Number(threshold),
      active: true
    });
    setIsSettingAlert(false);
  };

  const handleRemoveAlert = async () => {
    if (!auth.currentUser) return;
    await removePriceAlert(auth.currentUser.uid, product.id);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !comment.trim()) return;

    setIsSubmitting(true);
    try {
      await addReview({
        productId: product.id,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || auth.currentUser.email?.split('@')[0] || 'User',
        rating,
        comment: comment.trim(),
      });
      setComment('');
      setRating(5);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <span className="text-[10px] uppercase tracking-widest font-bold text-green-600 block mb-1">{product.category}</span>
            <h2 className="text-2xl font-black text-slate-900 leading-tight">{product.name}</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white rounded-full transition-colors shadow-sm border border-slate-100"
          >
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {/* Summary Grid with Image */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-b border-slate-100 dark:border-slate-800">
             {/* Left: Product Image */}
             <div className="aspect-square bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden border-r border-slate-100 dark:border-slate-800">
                {product.imageUrl ? (
                  <img 
                    src={product.imageUrl} 
                    alt={product.name} 
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" 
                    referrerPolicy="no-referrer" 
                  />
                ) : (
                  <IndianRupee className="w-24 h-24 text-slate-200" />
                )}
             </div>

             {/* Right: Quick Info */}
             <div className="p-8 flex flex-col justify-between bg-white dark:bg-slate-900">
                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-4xl font-black text-slate-900 dark:text-white mb-2">{averageRating}</div>
                      <div className="flex gap-0.5 mb-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star 
                            key={s} 
                            className={`w-4 h-4 ${s <= Math.round(Number(averageRating)) ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-slate-700'}`} 
                          />
                        ))}
                      </div>
                      <div className="text-[10px] uppercase font-black text-slate-400 tracking-widest">
                        {reviews.length} {t('reviews')}
                      </div>
                    </div>
                    {profile && (
                      <button 
                        onClick={handleToggleWishlist}
                        className={`p-4 rounded-2xl shadow-sm transition-all active:scale-95 border ${
                          isInWishlist 
                            ? 'bg-rose-50 border-rose-100 text-rose-500' 
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-300'
                        }`}
                      >
                        <Heart className={`w-6 h-6 ${isInWishlist ? 'fill-current' : ''}`} />
                      </button>
                    )}
                  </div>

                  <div>
                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{t('price')} per {product.unit}</div>
                    <div className="text-4xl font-black text-green-600 font-mono italic tracking-tighter">
                      {formatPrice(product.price)}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 mt-8">
                  {profile && (
                    <button 
                      onClick={handleAddToCart}
                      disabled={product.stock <= 0}
                      className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-slate-200 text-white font-black rounded-2xl shadow-xl shadow-green-100 dark:shadow-none hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 group"
                    >
                      <ShoppingCart className={`w-5 h-5 group-hover:rotate-12 transition-transform ${product.stock <= 0 ? 'hidden' : ''}`} />
                      {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                  )}
                  <p className={`text-center text-[10px] font-black uppercase tracking-widest ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {product.stock > 0 ? `${product.stock} items remaining` : 'Temporarily unavailable'}
                  </p>
                </div>
             </div>
          </div>

          <div className="p-8 space-y-12">
            {/* Price Alerts */}
            <div className="max-w-xl">
              {currentAlert ? (
                <div className="bg-green-50 dark:bg-green-900/10 p-5 rounded-2xl border border-green-100 dark:border-green-900/20 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-green-700 dark:text-green-400 mb-1">
                      <Bell className="w-4 h-4 fill-current" />
                      <span className="text-xs font-bold uppercase tracking-widest">{t('price_alert_active')}</span>
                    </div>
                    <p className="text-sm text-green-600/80 font-medium">{t('price_alert_desc', { val: currentAlert.threshold })}</p>
                  </div>
                  <button onClick={handleRemoveAlert} className="p-2 text-green-400 hover:text-red-500 transition-colors">
                    <BellOff className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {!isSettingAlert ? (
                    <button 
                      onClick={() => setIsSettingAlert(true)}
                      className="w-full flex items-center justify-center gap-2 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 hover:border-green-500 hover:text-green-600 transition-all font-bold text-sm"
                    >
                      <Bell className="w-4 h-4" />
                      {t('notify_price_drop')}
                    </button>
                  ) : (
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-blue-100 dark:border-slate-800 shadow-xl">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">{language === 'hi' ? 'मुझे सूचित करें यदि मूल्य पहुँचता है' : 'Notify me if price hits'}</label>
                      <div className="flex gap-2">
                        <input 
                          type="number"
                          value={threshold}
                          onChange={(e) => setThreshold(Number(e.target.value))}
                          className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-lg font-black font-mono focus:ring-2 focus:ring-green-500 outline-none"
                        />
                        <button 
                          onClick={handleSetAlert}
                          className="px-6 bg-green-600 text-white rounded-xl font-black shadow-lg shadow-green-100"
                        >{t('set')}</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            {/* Description */}
            {product.description && (
              <div className="bg-slate-50 dark:bg-slate-800/50 p-8 rounded-3xl border border-slate-100 dark:border-slate-800">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Product Story</h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium">{product.description}</p>
              </div>
            )}

          {/* Add Review */}
          {auth.currentUser && (
            <form onSubmit={handleSubmitReview} className="space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-green-600" />
                {t('write_review')}
              </h3>
              
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    className="p-1 transition-transform active:scale-90"
                  >
                    <Star className={`w-6 h-6 ${s <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-slate-700'}`} />
                  </button>
                ))}
              </div>

              <textarea
                placeholder={language === 'hi' ? 'इस उत्पाद के साथ अपना अनुभव साझा करें...' : "Share your experience with this product..."}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition-all resize-none h-24 text-sm dark:text-white"
                required
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-green-100 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? t('posting') : t('post_review')}
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Reviews List */}
          <div className="space-y-6">
            <h3 className="font-bold text-slate-900 dark:text-white text-lg">{t('reviews')}</h3>
            {reviews.length === 0 ? (
              <div className="text-center py-10 text-slate-400 italic bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                {t('no_reviews')}
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map(review => (
                  <motion.div 
                    key={review.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-5 border border-slate-100 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 hover:border-green-100 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-none">{review.userName}</h4>
                          <div className="flex mt-1">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star 
                                key={s} 
                                className={`w-2.5 h-2.5 ${s <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-slate-700'}`} 
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {review.createdAt?.seconds 
                          ? new Date(review.createdAt.seconds * 1000).toLocaleDateString()
                          : (language === 'hi' ? 'अभी अभी' : 'Just now')}
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{review.comment}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  </motion.div>
  );
};
