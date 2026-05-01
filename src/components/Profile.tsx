import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { subscribeToProfile, updateProfile } from '../lib/store';
import { auth } from '../lib/firebase';
import { User, Mail, Shield, Calendar, Heart, ArrowRight, Camera, MapPin, Save, Edit, Package } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../lib/LanguageContext';
import { useNavigate } from 'react-router-dom';

export const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedAddress, setEditedAddress] = useState('');
  const [editedPhoto, setEditedPhoto] = useState('');
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      return subscribeToProfile(user.uid, (p) => {
        setProfile(p);
        if (p) {
          setEditedAddress(p.address || '');
          setEditedPhoto(p.photoURL || '');
        }
      });
    }
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    await updateProfile(profile.id, {
      address: editedAddress,
      photoURL: editedPhoto
    });
    setIsEditing(false);
  };

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/20 rounded-3xl overflow-hidden flex items-center justify-center text-green-600 border-4 border-white dark:border-slate-900 shadow-xl">
              {profile.photoURL ? (
                <img src={profile.photoURL} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10" />
              )}
            </div>
            <button 
              onClick={() => setIsEditing(true)}
              className="absolute -bottom-2 -right-2 p-2 bg-green-600 text-white rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {t('profile')}
            </h2>
            <p className="text-slate-500 dark:text-slate-400">Account #{profile.id.slice(-6).toUpperCase()}</p>
          </div>
        </div>
        <button 
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
            isEditing 
              ? 'bg-green-600 text-white shadow-lg' 
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          {isEditing ? <Save className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
          {isEditing ? 'Save Changes' : 'Edit Profile'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Mail className="w-3 h-3" />
                  Email Address
                </label>
                <div className="font-bold text-slate-900 dark:text-white truncate">{profile.email}</div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Shield className="w-3 h-3" />
                  Account Role
                </label>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                    profile.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {profile.role}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <MapPin className="w-3 h-3" />
                Delivery Address
              </label>
              {isEditing ? (
                <textarea 
                  value={editedAddress}
                  onChange={(e) => setEditedAddress(e.target.value)}
                  placeholder="Street name, landmark, area, pincode..."
                  className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl min-h-[100px] outline-none focus:ring-2 focus:ring-green-500 font-medium text-slate-900 dark:text-white"
                />
              ) : (
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-600 dark:text-slate-300 font-medium leading-relaxed italic">
                  {profile.address || 'No address added yet. Items will be delivered to your default location.'}
                </div>
              )}
            </div>

            {isEditing && (
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Camera className="w-3 h-3" />
                  Profile Photo URL
                </label>
                <input 
                  type="text"
                  value={editedPhoto}
                  onChange={(e) => setEditedPhoto(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-green-500 font-medium text-slate-900 dark:text-white"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button 
              onClick={() => navigate('/wishlist')}
              className="p-6 bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/20 rounded-2xl flex items-center justify-between group hover:shadow-lg hover:shadow-rose-100 dark:hover:shadow-none transition-all"
            >
              <div className="flex items-center gap-4 text-rose-600">
                <Heart className="w-6 h-6 fill-rose-100 dark:fill-rose-900/20" />
                <div className="text-left">
                  <div className="font-black text-rose-900 dark:text-rose-100 uppercase text-xs tracking-widest">Wishlist</div>
                  <div className="text-sm font-bold text-rose-600/80">{profile.shoppingList.length} Items</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-rose-400 group-hover:translate-x-1 transition-transform" />
            </button>

            <button 
              onClick={() => navigate('/my-orders')}
              className="p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-between group"
            >
              <div className="flex items-center gap-4 text-slate-600 dark:text-slate-300">
                <div className="p-2 bg-white dark:bg-slate-700 rounded-lg">
                  <Package className="w-5 h-5 text-slate-400" />
                </div>
                <div className="text-left">
                  <div className="font-black text-slate-900 dark:text-white uppercase text-xs tracking-widest">Orders</div>
                  <div className="text-sm font-bold text-slate-500">History</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
           <div className="p-8 bg-slate-900 rounded-[32px] text-white relative overflow-hidden">
              <div className="absolute -bottom-8 -right-8 opacity-10 blur-xl w-32 h-32 bg-green-500 rounded-full" />
              <Shield className="w-8 h-8 text-green-500 mb-4" />
              <h4 className="text-xl font-bold mb-2">Privacy Focus</h4>
              <p className="text-sm text-slate-400 font-medium leading-relaxed">
                Your data is never shared. We only use your address for deliveries.
              </p>
           </div>
           
           <div className="p-8 border border-slate-200 dark:border-slate-800 rounded-[32px] bg-white dark:bg-slate-900 space-y-6">
              <h4 className="text-slate-900 dark:text-white font-black uppercase text-xs tracking-widest">More Settings</h4>
              <nav className="space-y-1">
                <button className="w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-500 hover:text-green-600 transition-colors text-sm font-bold">
                  Notification Settings
                </button>
                <button className="w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-500 hover:text-green-600 transition-colors text-sm font-bold">
                  Privacy Policy
                </button>
                <button className="w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-500 hover:text-green-600 transition-colors text-sm font-bold">
                  Terms of Service
                </button>
              </nav>
           </div>
        </div>
      </div>
    </div>
  );
};
