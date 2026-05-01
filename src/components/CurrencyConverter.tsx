import React, { useState } from 'react';
import { RefreshCcw, ArrowRightLeft, Calculator, Coins } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCurrency, currencies, CurrencyCode } from '../lib/CurrencyContext';
import { useLanguage } from '../lib/LanguageContext';

export const CurrencyConverter: React.FC = () => {
  const { convert } = useCurrency();
  const { t } = useLanguage();
  
  const [amount, setAmount] = useState<number>(100);
  const [from, setFrom] = useState<CurrencyCode>('INR');
  const [to, setTo] = useState<CurrencyCode>('USD');

  const result = convert(amount, from, to);

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex flex-col gap-2 mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 dark:bg-amber-900/20 text-amber-600 rounded-lg">
            <Coins className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Exchange Calculator
          </h2>
        </div>
        <p className="text-slate-500 dark:text-slate-400">
          Quickly convert prices across global currencies with local rates.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="p-8 space-y-8">
          {/* Amount Input */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Transaction Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-xl">
                {currencies[from].symbol}
              </span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full pl-12 pr-6 py-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-2xl font-mono font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4">
            {/* From Selector */}
            <div className="flex-1 w-full space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">From</label>
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value as CurrencyCode)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 outline-none"
              >
                {Object.values(currencies).map(c => (
                  <option key={c.code} value={c.code}>{c.code} - {c.label}</option>
                ))}
              </select>
            </div>

            <button 
              onClick={swap}
              className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full hover:bg-amber-100 hover:text-amber-600 transition-all active:scale-90 mt-6"
            >
              <ArrowRightLeft className="w-5 h-5" />
            </button>

            {/* To Selector */}
            <div className="flex-1 w-full space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">To</label>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value as CurrencyCode)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 outline-none"
              >
                {Object.values(currencies).map(c => (
                  <option key={c.code} value={c.code}>{c.code} - {c.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Result Area */}
          <motion.div 
            key={`${amount}-${from}-${to}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-2xl text-center"
          >
            <div className="text-sm font-bold text-amber-600 uppercase tracking-widest mb-2 opacity-60">
              Estimated Result
            </div>
            <div className="text-4xl md:text-5xl font-mono font-black text-slate-900 dark:text-white">
              {currencies[to].symbol}{result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </motion.div>
        </div>

        {/* Footer info */}
        <div className="px-8 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <RefreshCcw className="w-3 h-3" />
            Rates updated daily
          </div>
          <div>
            1 {from} = {(currencies[from].rate / currencies[to].rate).toFixed(4)} {to}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-start gap-4">
          <div className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
            <Calculator className="w-5 h-5 text-slate-400" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-1">Precision Modes</h4>
            <p className="text-xs text-slate-500">Includes live rounding for specific currencies like JPY.</p>
          </div>
        </div>
        <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-start gap-4">
          <div className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
            <RefreshCcw className="w-5 h-5 text-slate-400" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-1">Auto-Sync</h4>
            <p className="text-xs text-slate-500">Converts all prices across the entire store automatically.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
