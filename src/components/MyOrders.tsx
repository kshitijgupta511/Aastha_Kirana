import React, { useState, useEffect } from 'react';
import { Order } from '../types';
import { subscribeToMyOrders } from '../lib/store';
import { auth } from '../lib/firebase';
import { ShoppingBag, ChevronRight, Clock, MapPin, IndianRupee } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCurrency } from '../lib/CurrencyContext';

export const MyOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const { formatPrice } = useCurrency();

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      return subscribeToMyOrders(user.uid, setOrders);
    }
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Order History</h2>
        <p className="text-slate-500">Track your past purchases</p>
      </div>

      <div className="space-y-4">
        {orders.map(order => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex flex-col md:flex-row justify-between mb-4 border-b border-slate-50 pb-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 flex items-center gap-2">
                    Order #...{order.id.slice(-6).toUpperCase()}
                    <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                      {order.status}
                    </span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    {new Date(order.createdAt?.seconds * 1000).toDateString()}
                  </p>
                </div>
              </div>
              <div className="text-right mt-4 md:mt-0">
                <div className="text-xl font-bold text-slate-900 font-mono">{formatPrice(order.totalAmount)}</div>
                <div className="text-xs text-slate-400">{order.items.length} Items</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                  <span className="text-sm font-semibold text-slate-700">{item.name}</span>
                  <span className="text-[10px] font-bold text-slate-400">x{item.quantity}</span>
                </div>
              ))}
            </div>
          </motion.div>
        ))}

        {orders.length === 0 && (
          <div className="bg-white p-20 text-center rounded-3xl border border-slate-100 italic text-slate-400">
            No orders found. Start shopping today!
          </div>
        )}
      </div>
    </div>
  );
};
