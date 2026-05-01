import React, { createContext, useContext, useEffect, useState } from 'react';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'JPY';

interface Currency {
  code: CurrencyCode;
  symbol: string;
  rate: number; // Rate relative to INR (1 Unit = X INR)
  label: string;
}

export const currencies: Record<CurrencyCode, Currency> = {
  INR: { code: 'INR', symbol: '₹', rate: 1, label: 'Indian Rupee' },
  USD: { code: 'USD', symbol: '$', rate: 83.5, label: 'US Dollar' },
  EUR: { code: 'EUR', symbol: '€', rate: 90.2, label: 'Euro' },
  GBP: { code: 'GBP', symbol: '£', rate: 105.4, label: 'British Pound' },
  JPY: { code: 'JPY', symbol: '¥', rate: 0.55, label: 'Japanese Yen' },
};

interface CurrencyContextType {
  activeCurrency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (amountInINR: number) => string;
  convert: (amount: number, from: CurrencyCode, to: CurrencyCode) => number;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeCurrency, setActiveCurrency] = useState<CurrencyCode>(() => {
    return (localStorage.getItem('currency') as CurrencyCode) || 'INR';
  });

  useEffect(() => {
    localStorage.setItem('currency', activeCurrency);
  }, [activeCurrency]);

  const convert = (amount: number, from: CurrencyCode, to: CurrencyCode) => {
    const inINR = amount * currencies[from].rate;
    return inINR / currencies[to].rate;
  };

  const formatPrice = (amountInINR: number) => {
    const converted = amountInINR / currencies[activeCurrency].rate;
    const currency = currencies[activeCurrency];
    
    return new Intl.NumberFormat(activeCurrency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency: activeCurrency,
      minimumFractionDigits: activeCurrency === 'JPY' ? 0 : 2,
      maximumFractionDigits: activeCurrency === 'JPY' ? 0 : 2,
    }).format(converted);
  };

  return (
    <CurrencyContext.Provider value={{ activeCurrency, setCurrency: setActiveCurrency, formatPrice, convert }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
