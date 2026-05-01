import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, signInWithGoogle, loginEmail, registerEmail } from '../lib/firebase';
import { LogIn, Loader2, Mail, Lock, UserPlus, ArrowRight, Languages } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../lib/LanguageContext';

export const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { language, setLanguage, t } = useLanguage();

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) await registerEmail(email, password);
      else await loginEmail(email, password);
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        {/* Language Selector */}
        <div className="fixed top-8 right-8 flex gap-2">
          <button 
            onClick={() => setLanguage('en')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${language === 'en' ? 'bg-green-600 text-white shadow-lg' : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800'}`}
          >
            English
          </button>
          <button 
            onClick={() => setLanguage('hi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${language === 'hi' ? 'bg-green-600 text-white shadow-lg' : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800'}`}
          >
            हिन्दी
          </button>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 border border-slate-200 dark:border-slate-800"
        >
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 text-green-600 rounded-2xl flex items-center justify-center shadow-inner">
               {isRegister ? <UserPlus className="w-8 h-8" /> : <LogIn className="w-8 h-8" />}
            </div>
          </div>
          
          <div className="text-center mb-8">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{t('welcome')}</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              {isRegister ? t('join_community') : t('login_desc')}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                required
                type="email" 
                placeholder={t('email_address')} 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition-all dark:text-white"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                required
                type="password" 
                placeholder={t('password')} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition-all dark:text-white"
              />
            </div>
            
            {error && <p className="text-xs text-red-500 font-bold text-center">{error}</p>}

            <button 
              type="submit"
              className="w-full py-3.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-green-100 flex items-center justify-center gap-2 group"
            >
              {isRegister ? t('create_account') : t('sign_in')}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100 dark:border-slate-800"></div></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white dark:bg-slate-900 px-4 text-slate-400 font-bold tracking-widest">{t('or_continue_with')}</span></div>
          </div>

          <button
            onClick={signInWithGoogle}
            className="w-full py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-3"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            {t('sign_in_google')}
          </button>

          <p className="text-center mt-8 text-sm font-medium text-slate-500 dark:text-slate-400">
            {isRegister ? t('already_have_account') : t('dont_have_account')}
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="ml-1 text-green-600 font-bold hover:underline"
            >
              {isRegister ? t('sign_in') : t('sign_up')}
            </button>
          </p>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
};
