import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { auth } from './lib/firebase.ts';
import { LayoutDashboard, Utensils, BarChart3, LogOut, LogIn, User as UserIcon } from 'lucide-react';
import Dashboard from './components/Dashboard.tsx';
import MealForm from './components/MealForm.tsx';
import Charts from './components/Charts.tsx';
import Admin from './components/Admin.tsx';
import Login from './components/Login.tsx';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-zinc-100 text-zinc-900 font-sans">
        <AnimatePresence mode="wait">
          {user ? (
            <div className="flex h-screen overflow-hidden">
              {/* Sidebar */}
              <aside className="w-64 bg-white border-r border-zinc-200 flex flex-col p-6">
                <div className="flex items-center gap-3 mb-10">
                  <div className="bg-emerald-500 p-2 rounded-xl text-white">
                    <Utensils className="w-6 h-6" />
                  </div>
                  <h1 className="text-xl font-bold tracking-tight">KaloPlán</h1>
                </div>

                <nav className="flex-1 space-y-1">
                  <SidebarItem to="/" icon={<LayoutDashboard size={20} />} label="Dashboard" />
                  <SidebarItem to="/admin" icon={<UserIcon size={20} />} label="Správa" />
                  <SidebarItem to="/charts" icon={<BarChart3 size={20} />} label="Statistiky" />
                </nav>

                <div className="pt-6 border-t border-zinc-200">
                  <div className="flex items-center gap-3 mb-4 px-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 text-xs font-bold uppercase">
                      {user.email?.[0]}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-sm font-semibold truncate">{user.email?.split('@')[0]}</p>
                      <p className="text-[10px] text-zinc-500 truncate">{user.email}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => signOut(auth)}
                    className="flex items-center gap-3 w-full px-3 py-2 text-sm text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <LogOut size={18} />
                    <span>Odhlásit se</span>
                  </button>
                </div>
              </aside>

              {/* Main Content */}
              <main className="flex-1 overflow-y-auto p-8 relative">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/meal/new" element={<MealForm />} />
                  <Route path="/meal/edit/:id" element={<MealForm />} />
                  <Route path="/charts" element={<Charts />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          ) : (
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          )}
        </AnimatePresence>
      </div>
    </Router>
  );
}

function SidebarItem({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) {
  return (
    <Link 
      to={to} 
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors group"
    >
      <span className="transition-colors">{icon}</span>
      <span className="text-sm font-semibold">{label}</span>
    </Link>
  );
}
