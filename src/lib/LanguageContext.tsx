import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'en' | 'hi';

interface Translations {
  [key: string]: {
    en: string;
    hi: string;
  };
}

export const translations: Translations = {
  // Auth / Login
  'welcome': { en: 'Welcome to AsthaKirana', hi: 'आस्था किराना में आपका स्वागत है' },
  'login_desc': { en: 'Your local daily essentials delivered with trust', hi: 'आपके स्थानीय दैनिक ईशेंशियल भरोसे के साथ' },
  'sign_in_google': { en: 'Sign in with Google', hi: 'गूगल के साथ साइन इन करें' },
  'join_community': { en: 'Join our community', hi: 'हमारे समुदाय में शामिल हों' },
  'email_address': { en: 'Email Address', hi: 'ईमेल पता' },
  'password': { en: 'Password', hi: 'पासवर्ड' },
  'create_account': { en: 'Create Account', hi: 'खाता बनाएँ' },
  'sign_in': { en: 'Sign In', hi: 'साइन इन करें' },
  'sign_up': { en: 'Sign Up', hi: 'साइन अप करें' },
  'or_continue_with': { en: 'Or continue with', hi: 'या इसके साथ जारी रखें' },
  'already_have_account': { en: 'Already have an account?', hi: 'पहले से ही एक खाता है?' },
  'dont_have_account': { en: "Don't have an account?", hi: 'खाता नहीं है?' },
  
  // Navigation
  'dashboard': { en: 'Dashboard', hi: 'डैशबोर्ड' },
  'inventory': { en: 'Inventory', hi: 'इन्वेंटरी' },
  'orders': { en: 'Orders', hi: 'ऑर्डर' },
  'reports': { en: 'Reports', hi: 'रिपोर्ट्स' },
  'browse': { en: 'Browse Products', hi: 'उत्पाद देखें' },
  'my_orders': { en: 'My Orders', hi: 'मेरे ऑर्डर' },
  'wishlist': { en: 'Wishlist', hi: 'इच्छा सूची' },
  'profile': { en: 'Profile', hi: 'प्रोफ़ाइल' },
  'logout': { en: 'Logout', hi: 'लॉगआउट' },
  'currency_tool': { en: 'Currency Tool', hi: 'मुद्रा साधन' },
  'select_currency': { en: 'Select Currency', hi: 'मुद्रा चुनें' },
  'cart': { en: 'Shopping Cart', hi: 'खरीदारी कार्ट' },
  'checkout': { en: 'Checkout', hi: 'चेकआउट' },
  'home': { en: 'Home', hi: 'होम' },
  'preferences': { en: 'Preferences', hi: 'वरीयताएँ' },
  'light_mode': { en: 'Light Mode', hi: 'लाइट मोड' },
  'dark_mode': { en: 'Dark Mode', hi: 'डार्क मोड' },

  // Categories
  'cat_all': { en: 'All', hi: 'सब' },
  'cat_grains': { en: 'Grains', hi: 'अनाज' },
  'cat_cosmetic': { en: 'Cosmetic', hi: 'कॉस्मेटिक' },
  'cat_spices': { en: 'Spices', hi: 'मसाले' },
  'cat_edible_oil': { en: 'Edible Oil', hi: 'खाद्य तेल' },
  'cat_snacks': { en: 'Snacks', hi: 'नाश्ता' },
  'cat_other': { en: 'Other', hi: 'अन्य' },

  // Browse Products
  'store_title': { en: 'Home Kitchen Store', hi: 'होम किचन स्टोर' },
  'store_desc': { en: 'Pick your daily essentials at best prices', hi: 'सर्वोत्तम कीमतों पर अपनी दैनिक ज़रूरतें चुनें' },
  'search_placeholder': { en: 'What are you looking for?', hi: 'आप क्या ढूंढ रहे हैं?' },
  'all': { en: 'All', hi: 'सब' },
  'in_stock': { en: 'In Stock', hi: 'स्टॉक में है' },
  'out_of_stock': { en: 'Out of Stock', hi: 'स्टॉक में नहीं है' },
  
  // Product Details
  'about_product': { en: 'About the Product', hi: 'उत्पाद के बारे में' },
  'reviews': { en: 'Reviews', hi: 'समीक्षाएँ' },
  'write_review': { en: 'Write a Review', hi: 'समीक्षा लिखें' },
  'post_review': { en: 'Post Review', hi: 'समीक्षा भेजें' },
  'posting': { en: 'Posting...', hi: 'भेज रहा है...' },
  'no_reviews': { en: 'Be the first to review this product!', hi: 'इस उत्पाद की पहली समीक्षा लिखें!' },
  'price_alert_active': { en: 'Price Alert Active', hi: 'मूल्य अलर्ट सक्रिय' },
  'price_alert_desc': { en: "We'll notify you if the price drops to ₹{val} or below.", hi: 'यदि मूल्य ₹{val} या उससे कम हो जाता है, तो हम आपको सूचित करेंगे।' },
  'notify_price_drop': { en: 'Notify me of Price Drops', hi: 'कीमत गिरने पर मुझे सूचित करें' },
  'set_alert': { en: 'Set Alert', hi: 'अलर्ट सेट करें' },
  
  // Common
  'cancel': { en: 'Cancel', hi: 'रद्द करें' },
  'save': { en: 'Save', hi: 'सहेजें' },
  'set': { en: 'Set', hi: 'सेट करें' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key: string, params?: Record<string, string | number>) => {
    let text = translations[key]?.[language] || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        text = text.replace(`{${k}}`, String(v));
      });
    }
    return text;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
