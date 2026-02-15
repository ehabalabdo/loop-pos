import React, { useState } from 'react';
import { Lock, Sun, Moon, ShieldCheck, AlertCircle } from 'lucide-react';
import { User } from '../types';
import { SYSTEM_USERS } from '../constants';
import { motion } from 'framer-motion';

interface Props {
  onLogin: (user: User) => void;
  isDarkMode: boolean;
  setIsDarkMode: (v: boolean) => void;
}

const LoginPage: React.FC<Props> = ({ onLogin, isDarkMode, setIsDarkMode }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const found = SYSTEM_USERS.find(
      u => (u.name === username || u.id === username) && u.password === password
    );

    if (found) {
      const { password: _, ...user } = found;
      onLogin(user);
    } else {
      setError('اسم المستخدم أو كلمة السر خاطئة');
    }
  };

  const quickLogin = (role: 'Admin' | 'Cashier') => {
    const user = SYSTEM_USERS.find(u => u.role === role);
    if (user) {
      const { password: _, ...userData } = user;
      onLogin(userData);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 relative overflow-hidden ${isDarkMode ? 'dark bg-[#020617]' : 'bg-slate-50'}`}>
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-bl from-loop/10 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-tr from-indigo-500/5 to-transparent rounded-full blur-3xl"></div>
      </div>

      <button onClick={() => setIsDarkMode(!isDarkMode)} className="absolute top-6 left-6 p-3 rounded-2xl bg-white/5 text-slate-400 hover:text-loop transition-all z-10">
        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative w-full max-w-md"
      >
        <div className="bg-white dark:bg-slate-900/80 backdrop-blur-2xl rounded-[3rem] border border-slate-200 dark:border-white/5 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="p-10 pb-6 text-center">
            <div className="w-20 h-20 bg-loop/10 text-loop rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner border border-loop/20">
              <ShieldCheck size={40} />
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">LOOP POS</h1>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] mt-2">Enterprise System v3.0</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-10 pb-6 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">اسم المستخدم</label>
              <input
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full px-8 py-5 bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5 rounded-2xl font-bold outline-none focus:ring-4 ring-loop/10 transition-all text-slate-900 dark:text-white"
                placeholder="أدخل اسم المستخدم..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">كلمة السر</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-8 py-5 bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5 rounded-2xl font-bold outline-none focus:ring-4 ring-loop/10 transition-all text-slate-900 dark:text-white"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-500">
                <AlertCircle size={18} />
                <span className="text-xs font-bold">{error}</span>
              </motion.div>
            )}

            <button type="submit" className="w-full py-5 bg-loop text-white rounded-2xl font-black shadow-xl shadow-loop/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3">
              <Lock size={18} /> تسجيل الدخول
            </button>
          </form>

          {/* Quick Login */}
          <div className="px-10 pb-10 space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-slate-200 dark:bg-white/5"></div>
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">دخول سريع (تجريبي)</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-white/5"></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => quickLogin('Admin')}
                className="py-4 bg-slate-900 dark:bg-white dark:text-black text-white rounded-2xl font-black text-[10px] uppercase shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                🔑 دخول كمدير
              </button>
              <button
                onClick={() => quickLogin('Cashier')}
                className="py-4 bg-emerald-500 text-white rounded-2xl font-black text-[10px] uppercase shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                💰 دخول ككاشير
              </button>
            </div>
          </div>
        </div>

        <p className="text-center mt-6 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
          © 2026 LOOP POS — Jordan Enterprise Edition
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;
