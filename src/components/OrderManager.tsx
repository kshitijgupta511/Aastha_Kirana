import React, { useState, useEffect } from 'react';
import { Product, Order, OrderItem } from '../types';
import { subscribeToProducts, subscribeToOrders, placeOrder, updateOrderStatus } from '../lib/store';
import { auth } from '../lib/firebase';
import { Plus, ShoppingCart, Search, User, Phone, CheckCircle, Clock, X, Trash2, IndianRupee, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCurrency } from '../lib/CurrencyContext';

export const OrderManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const { formatPrice } = useCurrency();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isNewOrder, setIsNewOrder] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // New Order State
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [customer, setCustomer] = useState({ name: '', phone: '' });

  useEffect(() => {
    const unsubProducts = subscribeToProducts(setProducts);
    const unsubOrders = subscribeToOrders(setOrders);
    return () => {
      unsubProducts();
      unsubOrders();
    };
  }, []);

  const handleStatusChange = async (orderId: string, status: Order['status']) => {
    await updateOrderStatus(orderId, status);
  };

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      setCart(cart.map(item => 
        item.productId === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { 
        productId: product.id, 
        name: product.name, 
        price: product.price, 
        quantity: 1 
      }]);
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.productId !== id));
  };

  const updateCartQty = (id: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart(cart.map(item => item.productId === id ? { ...item, quantity: qty } : item));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    await placeOrder({
      userId: auth.currentUser?.uid || 'guest',
      items: cart,
      totalAmount,
      customerName: customer.name,
      customerPhone: customer.phone,
      status: 'completed'
    });
    setIsNewOrder(false);
    setCart([]);
    setCustomer({ name: '', phone: '' });
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) && p.stock > 0
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Orders & Billing</h2>
          <p className="text-slate-500">Track sales and process new orders</p>
        </div>
        <button
          onClick={() => setIsNewOrder(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all font-semibold"
        >
          <Plus className="w-5 h-5" />
          Create New Order
        </button>
      </div>

      <AnimatePresence>
        {isNewOrder && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
          >
            <motion.div 
              className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
            >
              {/* Product Selection */}
              <div className="flex-1 p-6 border-r border-slate-100 flex flex-col overflow-hidden">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">Select Products</h3>
                  <div className="relative w-48">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar grid grid-cols-1 md:grid-cols-2 gap-3 pb-4">
                  {filteredProducts.map(p => (
                    <button
                      key={p.id}
                      onClick={() => addToCart(p)}
                      className="p-3 border border-slate-200 rounded-2xl text-left hover:border-green-500 hover:bg-green-50/50 transition-all group"
                    >
                      <div className="font-semibold text-slate-800">{p.name}</div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-sm text-slate-500">{formatPrice(p.price)}/{p.unit}</span>
                        <span className="text-xs px-2 py-0.5 bg-slate-100 rounded-full text-slate-600">Stock: {p.stock}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Cart & Billing */}
              <div className="w-full md:w-80 bg-slate-50 p-6 flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-green-600" />
                    <h3 className="font-bold text-lg">Billing</h3>
                  </div>
                  <button onClick={() => setIsNewOrder(false)} className="p-1 hover:bg-slate-200 rounded-full">
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Customer Name"
                      value={customer.name}
                      onChange={(e) => setCustomer({...customer, name: e.target.value})}
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-white"
                    />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Customer Phone"
                      value={customer.phone}
                      onChange={(e) => setCustomer({...customer, phone: e.target.value})}
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-white"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto mb-6 space-y-3 pr-1">
                  {cart.map(item => (
                    <div key={item.productId} className="flex justify-between items-start gap-2">
                      <div className="flex-1">
                        <div className="text-sm font-semibold truncate">{item.name}</div>
                        <div className="text-xs text-slate-500">{formatPrice(item.price)} x {item.quantity}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input 
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateCartQty(item.productId, Number(e.target.value))}
                          className="w-10 text-center text-sm py-0.5 border border-slate-200 rounded"
                        />
                        <button onClick={() => removeFromCart(item.productId)} className="text-slate-400 hover:text-red-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {cart.length === 0 && (
                    <div className="text-center py-8 text-slate-400 text-sm">Cart is empty</div>
                  )}
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-4">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total</span>
                    <span className="text-green-600">{formatPrice(totalAmount)}</span>
                  </div>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={cart.length === 0}
                    className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white rounded-xl font-bold shadow-lg shadow-green-100 transition-all"
                  >
                    Complete Order
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {orders.map(order => (
          <motion.div
            layout
            key={order.id}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 border border-slate-100">
                  <ShoppingCart className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{order.customerName || 'Guest Customer'}</h4>
                  <p className="text-xs text-slate-400">Order ID: {order.id.slice(-8).toUpperCase()}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-green-600 font-mono">{formatPrice(order.totalAmount)}</div>
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold text-slate-400 mt-1">
                  <Clock className="w-3 h-3" />
                  {new Date(order.createdAt?.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm text-slate-600">
                  <span>{item.name} <span className="text-slate-400">x{item.quantity}</span></span>
                  <span className="font-mono">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
              <span className="text-xs text-slate-400">
                {new Date(order.createdAt?.seconds * 1000).toDateString()}
              </span>
              <div className="flex items-center gap-2">
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value as Order['status'])}
                  className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-lg outline-none transition-colors border-none cursor-pointer ${
                    order.status === 'completed' ? 'bg-green-50 text-green-600' : 
                    order.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
                  }`}
                >
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <div className="flex items-center gap-1 text-green-600">
                  {order.status === 'completed' && <CheckCircle className="w-3.5 h-3.5" />}
                  {order.status === 'pending' && <Clock className="w-3.5 h-3.5" />}
                  {order.status === 'cancelled' && <AlertCircle className="w-3.5 h-3.5" />}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {orders.length === 0 && (
          <div className="lg:col-span-2 py-20 text-center border-2 border-dashed border-slate-200 rounded-3xl">
             <ShoppingCart className="w-12 h-12 text-slate-200 mx-auto mb-4" />
             <p className="text-slate-500 font-medium font-sans">No orders processed yet</p>
          </div>
        )}
      </div>
    </div>
  );
};
