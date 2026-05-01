import React, { useState, useEffect } from 'react';
import { Notification } from '../types';
import { subscribeToNotifications, markNotificationAsRead } from '../lib/store';
import { auth } from '../lib/firebase';
import { Bell, Check, Info, Package, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const NotificationCenter: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      return subscribeToNotifications(user.uid, setNotifications);
    }
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 text-slate-500 hover:text-slate-900 rounded-full hover:bg-slate-100 relative transition-colors"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="absolute right-0 mt-2 w-80 max-h-[400px] bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="font-bold text-slate-800">Notifications</h3>
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{notifications.length} total</span>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-50 custom-scrollbar">
                {notifications.map(n => (
                  <div 
                    key={n.id} 
                    className={`p-4 hover:bg-slate-50 transition-colors relative group ${!n.read ? 'bg-blue-50/30' : ''}`}
                  >
                    <div className="flex gap-3">
                      <div className={`mt-1 p-1.5 rounded-lg ${n.type === 'order' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                        {n.type === 'order' ? <Package className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h4 className="text-sm font-bold text-slate-900 leading-tight">{n.title}</h4>
                          {!n.read && (
                            <button 
                              onClick={() => markNotificationAsRead(n.id)}
                              className="p-1 hover:bg-white rounded transition-colors"
                            >
                              <Check className="w-3 h-3 text-green-600" />
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{n.message}</p>
                        <p className="text-[10px] text-slate-400 mt-2">
                          {new Date(n.createdAt?.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {notifications.length === 0 && (
                  <div className="p-10 text-center text-slate-400">
                    <Info className="w-8 h-8 mx-auto mb-2 opacity-20" />
                    <p className="text-sm italic">No notifications yet</p>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
