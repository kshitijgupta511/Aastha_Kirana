/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthGuard } from './components/AuthGuard';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { InventoryManager } from './components/InventoryManager';
import { OrderManager } from './components/OrderManager';
import { SalesReport } from './components/SalesReport';
import { BrowseProducts } from './components/BrowseProducts';
import { MyOrders } from './components/MyOrders';
import { Wishlist } from './components/Wishlist';
import { Profile } from './components/Profile';
import { CurrencyConverter } from './components/CurrencyConverter';
import { Cart } from './components/Cart';
import { ViewType, UserProfile } from './types';
import { subscribeToProfile } from './lib/store';
import { auth } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from './lib/LanguageContext';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Home } from './components/Home';

function AppContent() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const location = useLocation();

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        unsubProfile = subscribeToProfile(user.uid, (p) => {
          setProfile(p);
        });
      } else {
        if (unsubProfile) {
          unsubProfile();
          unsubProfile = null;
        }
        setProfile(null);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const isAdmin = profile?.role === 'admin';

  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-50 transition-colors duration-300">
        <Sidebar />
        
        <main className="flex-1 lg:ml-64 p-4 md:p-8 pt-20 lg:pt-24 transition-all duration-300">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-6xl mx-auto"
            >
              <Routes>
                {/* Global Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/browse" element={<BrowseProducts />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/currency-converter" element={<CurrencyConverter />} />
                
                {/* Customer Routes */}
                <Route path="/my-orders" element={<MyOrders />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/cart" element={<Cart />} />
                
                {/* Admin Routes */}
                <Route 
                  path="/dashboard" 
                  element={isAdmin ? <Dashboard /> : <Navigate to="/browse" />} 
                />
                <Route 
                  path="/inventory" 
                  element={isAdmin ? <InventoryManager /> : <Navigate to="/browse" />} 
                />
                <Route 
                  path="/orders" 
                  element={isAdmin ? <OrderManager /> : <Navigate to="/browse" />} 
                />
                <Route 
                  path="/reports" 
                  element={isAdmin ? <SalesReport /> : <Navigate to="/browse" />} 
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </AuthGuard>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
