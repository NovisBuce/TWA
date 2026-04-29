import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase.ts';
import { motion } from 'motion/react';
import { LogIn, UserPlus } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-100">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white border border-zinc-200 p-10 rounded-[32px] shadow-sm"
      >
        <div className="flex flex-col items-center gap-4 mb-10 text-center">
          <div className="bg-emerald-500 p-4 rounded-2xl text-white shadow-lg shadow-emerald-500/20">
            <LogIn size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900">KaloPlán</h2>
            <p className="text-sm text-zinc-500 font-medium">Vítejte v novém standardu sledování kalorií</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mb-2.5 ml-1">Uživatelský Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-semibold transition-all"
              placeholder="vladimir@kalorie.cz"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mb-2.5 ml-1">Tajné Heslo</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-semibold transition-all"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-red-500 text-xs font-bold text-center bg-red-50 p-3 rounded-xl">{error}</p>}

          <button 
            type="submit"
            className="w-full bg-zinc-900 text-white py-4 font-bold uppercase tracking-widest text-sm rounded-2xl hover:bg-zinc-800 transition-all shadow-lg active:scale-95"
          >
            {isRegistering ? 'Zaregistrovat se' : 'Přihlásit se'}
          </button>
        </form>

        <div className="mt-10 text-center">
          <button 
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-emerald-500 transition-colors"
          >
            {isRegistering ? 'Mám již účet? Přihlásit' : 'Nemám účet? Vytvořit zdarma'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
