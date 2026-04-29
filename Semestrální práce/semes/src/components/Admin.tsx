import React, { useState, useEffect } from 'react';
import { auth } from '../lib/firebase.ts';
import { Meal } from '../types.ts';
import { Edit2, Trash2, Download, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export default function Admin() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchMeals();
  }, []);

  const fetchMeals = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch('/api/meals', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setMeals(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const deleteMeal = async (id: string) => {
    if (!confirm('Opravdu chcete smazat toto jídlo?')) return;
    try {
      const token = await auth.currentUser?.getIdToken();
      await fetch(`/api/meals/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setMeals(meals.filter(m => m.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleExport = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch('/api/export', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meals_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
    }
  };

  const filteredMeals = meals.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-10 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 leading-tight">Správa jídel</h1>
          <p className="text-sm text-zinc-500 font-medium">Přehled a úprava všech vašich záznamů</p>
        </div>
        
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 bg-white border border-zinc-200 px-6 py-3 font-bold uppercase tracking-wider text-xs rounded-2xl hover:bg-zinc-50 transition-all shadow-sm active:scale-95"
        >
          <Download size={16} />
          Exportovat CSV
        </button>
      </header>

      <div className="bento-card !p-0 overflow-hidden">
        <div className="p-6 border-b border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text" 
              placeholder="Vyhledat jídlo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-zinc-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium text-sm transition-all"
            />
          </div>
          <Link 
            to="/meal/new" 
            className="flex items-center justify-center gap-2 bg-emerald-500 text-white px-8 py-3 text-xs font-bold uppercase tracking-widest rounded-2xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
          >
            Nové jídlo
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
              <tr>
                <th className="p-5">Datum</th>
                <th className="p-5">Název</th>
                <th className="p-5">Energie</th>
                <th className="p-5 text-right">Akce</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {filteredMeals.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-16 text-center text-zinc-400 italic font-medium">Nenalezena žádná jídla.</td>
                </tr>
              ) : (
                filteredMeals.map((meal) => (
                  <tr key={meal.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="p-5 text-zinc-500 font-bold text-xs">{meal.date}</td>
                    <td className="p-5 font-bold text-zinc-900">{meal.name}</td>
                    <td className="p-5">
                      <span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md font-bold text-xs">
                        {meal.calories} kcal
                      </span>
                    </td>
                    <td className="p-5">
                      <div className="flex items-center justify-end gap-2">
                        <Link 
                          to={`/meal/edit/${meal.id}`}
                          className="p-3 text-zinc-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-all"
                        >
                          <Edit2 size={16} />
                        </Link>
                        <button 
                          onClick={() => meal.id && deleteMeal(meal.id)}
                          className="p-3 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
