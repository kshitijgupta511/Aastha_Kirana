import React, { useState, useEffect, useRef } from 'react';
import { Product } from '../types';
import { subscribeToProducts, addProduct, updateProduct, deleteProduct, uploadImage } from '../lib/store';
import { Plus, Pencil, Trash2, Save, X, Search, Package, IndianRupee, Upload, Camera, Loader2, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCurrency } from '../lib/CurrencyContext';

export const InventoryManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const { formatPrice } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    stock: 0,
    unit: 'kg',
    category: 'Grains',
    description: '',
    imageUrl: ''
  });

  useEffect(() => {
    return subscribeToProducts(setProducts);
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const url = await uploadImage(file, 'products');
      setFormData({ ...formData, imageUrl: url });
    } catch (err) {
      alert('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await addProduct(formData);
    setIsAdding(false);
    setFormData({ name: '', price: 0, stock: 0, unit: 'kg', category: 'Grains', description: '', imageUrl: '' });
  };

  const handleUpdate = async (id: string, updates: Partial<Product>) => {
    await updateProduct(id, updates);
    setEditingId(null);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 leading-tight">Product Inventory</h2>
          <p className="text-slate-500">Manage your stock, prices, and products</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm self-start"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 transition-all font-sans"
        />
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">New Product</h3>
              <button onClick={() => setIsAdding(false)} className="p-1 hover:bg-slate-100 rounded-full">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  placeholder="e.g. Basmati Rice"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Price (₹)</label>
                <input
                  required
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Initial Stock</label>
                <input
                  required
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Unit</label>
                <select
                  value={formData.unit}
                  onChange={(e) => setFormData({...formData, unit: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                >
                  <option value="kg">kg</option>
                  <option value="gram">gram</option>
                  <option value="liter">liter</option>
                  <option value="ml">ml</option>
                  <option value="piece">piece</option>
                  <option value="packet">packet</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                >
                  <option value="Grains">Grains</option>
                  <option value="Cosmetic">Cosmetic</option>
                  <option value="Spices">Spices</option>
                  <option value="Edible Oil">Edible Oil</option>
                  <option value="Snacks">Snacks</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="md:col-span-3 space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Product Image</label>
                <div className="flex items-center gap-4">
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-24 h-24 bg-slate-50 dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors relative overflow-hidden"
                  >
                    {formData.imageUrl ? (
                      <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : isUploading ? (
                      <Loader2 className="w-6 h-6 text-green-600 animate-spin" />
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-slate-400" />
                        <span className="text-[10px] text-slate-500 font-bold mt-1">Upload</span>
                      </>
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      placeholder="Paste image URL or upload above..."
                    />
                    <input 
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      className="hidden"
                      accept="image/*"
                    />
                    <p className="text-[10px] text-slate-400 font-medium italic">Supports JPG, PNG, WEBP. Max 2MB recommended.</p>
                  </div>
                </div>
              </div>
              <div className="md:col-span-3 space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg h-24 resize-none"
                  placeholder="e.g. Premium quality rice from our local farms..."
                />
              </div>
              <div className="md:col-span-3 flex justify-end">
                <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                  Save Product
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-bottom border-slate-100">
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Price</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Stock</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredProducts.map((p) => (
                <motion.tr 
                  layout
                  key={p.id} 
                  className="hover:bg-slate-50/50 transition-colors group"
                >
                <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 overflow-hidden">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <Package className="w-5 h-5" />
                        )}
                      </div>
                        <div className="flex-1">
                          {editingId === p.id ? (
                            <div className="space-y-2">
                              <input
                                autoFocus
                                className="w-full px-2 py-1 border border-blue-200 rounded text-sm"
                                defaultValue={p.name}
                                onBlur={(e) => handleUpdate(p.id, { name: e.target.value })}
                              />
                              <input
                                className="w-full px-2 py-1 border border-blue-200 rounded text-xs"
                                defaultValue={p.imageUrl}
                                onBlur={(e) => handleUpdate(p.id, { imageUrl: e.target.value })}
                                placeholder="Image URL..."
                              />
                              <textarea
                                className="w-full px-2 py-1 border border-blue-200 rounded text-xs h-12 resize-none"
                                defaultValue={p.description}
                                onBlur={(e) => handleUpdate(p.id, { description: e.target.value })}
                                placeholder="Add description..."
                              />
                            </div>
                          ) : (
                            <>
                              <span className="font-medium text-slate-900 block">{p.name}</span>
                              {p.description && (
                                <p className="text-xs text-slate-500 line-clamp-2 mt-1 max-w-xs">{p.description}</p>
                              )}
                            </>
                          )}
                          <span className="text-xs text-slate-400 capitalize">{p.unit}</span>
                        </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-sm">
                    {p.category}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {editingId === p.id ? (
                      <input
                        type="number"
                        className="w-20 px-2 py-1 border border-blue-200 rounded text-right ml-auto block"
                        defaultValue={p.price}
                        onBlur={(e) => handleUpdate(p.id, { price: Number(e.target.value) })}
                      />
                    ) : (
                      <span className="font-mono text-slate-900">{formatPrice(p.price)}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                       {editingId === p.id ? (
                        <input
                          type="number"
                          className="w-20 px-2 py-1 border border-blue-200 rounded text-right"
                          defaultValue={p.stock}
                          onBlur={(e) => handleUpdate(p.id, { stock: Number(e.target.value) })}
                        />
                      ) : (
                        <>
                          <span className={`${p.stock < 10 ? 'text-red-600 font-bold' : 'text-slate-600'}`}>
                            {p.stock}
                          </span>
                          <div className="flex flex-col opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => handleUpdate(p.id, { stock: p.stock + 1 })}
                              className="text-[10px] text-green-600 hover:text-green-700 font-bold"
                            >+1</button>
                            <button 
                              onClick={() => handleUpdate(p.id, { stock: Math.max(0, p.stock - 1) })}
                              className="text-[10px] text-red-600 hover:text-red-700 font-bold"
                            >-1</button>
                          </div>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => setEditingId(editingId === p.id ? null : p.id)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        {editingId === p.id ? <Save className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm('Delete this product?')) deleteProduct(p.id);
                        }}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {filteredProducts.length === 0 && (
            <div className="p-12 text-center">
              <Package className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500">No products found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
