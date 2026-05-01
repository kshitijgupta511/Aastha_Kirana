import React, { useState, useEffect } from 'react';
import { Product, Order } from '../types';
import { subscribeToProducts, subscribeToOrders } from '../lib/store';
import { 
  Package, 
  ShoppingCart, 
  AlertTriangle, 
  ArrowUpRight, 
  Clock, 
  ChevronRight,
  TrendingUp,
  LayoutDashboard
} from 'lucide-react';
import { motion } from 'framer-motion';

import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubP = subscribeToProducts(setProducts);
    const unsubO = subscribeToOrders(setOrders);
    return () => { unsubP(); unsubO(); };
  }, []);

  const lowStockCount = products.filter(p => p.stock < 10).length;
  const todayOrders = orders.filter(o => {
    const today = new Date();
    const orderDate = new Date(o.createdAt?.seconds * 1000);
    return today.toDateString() === orderDate.toDateString();
  });
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Overview</h2>
          <p className="text-slate-500 font-medium">Welcome back to AsthaKirana Store manager</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-green-50 text-green-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Today's Revenue</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-bold font-mono">₹{todayRevenue.toFixed(0)}</h3>
            <span className="text-xs text-green-600 font-bold bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" />
              Live
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Today's Orders</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-bold">{todayOrders.length}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Low Stock Items</p>
          <div className="flex items-end justify-between">
            <h3 className={`text-2xl font-bold ${lowStockCount > 0 ? 'text-amber-600' : 'text-slate-900'}`}>{lowStockCount}</h3>
            {lowStockCount > 0 && (
              <button 
                onClick={() => navigate('/inventory')}
                className="text-xs text-amber-600 font-bold hover:underline"
              >View All</button>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-slate-50 text-slate-600 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Products</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-bold">{products.length}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-400" />
              Recent Orders
            </h3>
            <button 
              onClick={() => navigate('/orders')}
              className="text-sm font-semibold text-green-600 hover:text-green-700 flex items-center gap-1"
            >
              All Orders <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm divide-y divide-slate-50 overflow-hidden">
            {orders.slice(0, 5).map(o => (
              <div key={o.id} className="p-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center font-bold text-slate-400 text-xs text-center leading-tight tracking-tighter">
                    {o.customerName?.charAt(0) || 'G'}
                  </div>
                  <div>
                    <h5 className="font-semibold text-slate-900">{o.customerName || 'Guest Customer'}</h5>
                    <p className="text-xs text-slate-400">{o.items.length} items</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-900 font-mono">₹{o.totalAmount.toFixed(2)}</div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold">{o.status}</div>
                </div>
              </div>
            ))}
            {orders.length === 0 && <div className="p-10 text-center text-slate-400">No orders yet</div>}
          </div>
        </div>

        <div className="space-y-4">
           <h3 className="text-lg font-bold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Low Stock Alert
            </h3>
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm divide-y divide-slate-50 overflow-hidden">
              {products.filter(p => p.stock < 10).slice(0, 8).map(p => (
                <div key={p.id} className="p-4 flex items-center justify-between">
                  <div className="flex-1">
                    <h5 className="font-semibold text-slate-800 text-sm truncate">{p.name}</h5>
                    <p className="text-xs text-slate-400">{p.category}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-red-600">{p.stock} <span className="text-[10px] text-slate-400 font-normal uppercase">{p.unit}</span></div>
                    <button 
                      onClick={() => navigate('/inventory')}
                      className="text-[10px] font-bold text-blue-600 hover:underline uppercase"
                    >Refill</button>
                  </div>
                </div>
              ))}
              {products.filter(p => p.stock < 10).length === 0 && (
                <div className="p-10 text-center text-slate-400 text-sm italic">All stock levels healthy</div>
              )}
            </div>
        </div>
      </div>
    </div>
  );
};
