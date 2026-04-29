import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { auth } from '../lib/firebase.ts';
import { Meal } from '../types.ts';
import { Save, ArrowLeft, Utensils } from 'lucide-react';
import { motion } from 'motion/react';

export default function MealForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<Meal>>({
    name: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (id) {
      fetchMeal();
    }
  }, [id]);

  const fetchMeal = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch(`/api/meals`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      const meal = data.find((m: Meal) => m.id === id);
      if (meal) {
        setFormData(meal);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      const url = id ? `/api/meals/${id}` : '/api/meals';
      const method = id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        navigate('/');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-10">
      <header className="flex items-center gap-6">
        <button 
          onClick={() => navigate(-1)} 
          className="p-3 bg-white border border-zinc-200 rounded-2xl hover:bg-zinc-50 transition-all shadow-sm active:scale-95"
        >
          <ArrowLeft size={20} className="text-zinc-600" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 leading-tight">
            {id ? 'Upravit jídlo' : 'Přidat nové jídlo'}
          </h1>
          <p className="text-sm text-zinc-500 font-medium">Zadejte nutriční hodnoty vašeho pokrmu</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="bento-card space-y-8">
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2.5 ml-1">Název jídla</label>
          <input 
            type="text" 
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full bg-zinc-50 border border-zinc-200 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-semibold transition-all"
            placeholder="např. Kuřecí prsa s jasmínovou rýží"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2.5 ml-1">Datum konzumace</label>
            <input 
              type="date" 
              name="date"
              required
              value={formData.date}
              onChange={handleChange}
              className="w-full bg-zinc-50 border border-zinc-200 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-semibold transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2.5 ml-1">Energie (kcal)</label>
            <input 
              type="number" 
              name="calories"
              required
              min="0"
              value={formData.calories}
              onChange={handleChange}
              className="w-full bg-zinc-50 border border-zinc-200 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-semibold transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <MacroInput label="Proteiny (g)" name="protein" value={formData.protein} onChange={handleChange} color="text-blue-500" />
          <MacroInput label="Sacharidy (g)" name="carbs" value={formData.carbs} onChange={handleChange} color="text-amber-500" />
          <MacroInput label="Tuky (g)" name="fat" value={formData.fat} onChange={handleChange} color="text-rose-500" />
        </div>

        <button 
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-500 text-white py-4 font-bold uppercase tracking-widest rounded-2xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Save size={20} className="group-hover:scale-110 transition-transform" />
              <span className="text-sm">{id ? 'Uložit změny' : 'Vytvořit záznam'}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

function MacroInput({ label, name, value, onChange, color }: { label: string, name: string, value: any, onChange: any, color: string }) {
  return (
    <div>
      <label className={`block text-[10px] font-bold uppercase tracking-wider mb-2 ml-1 ${color}`}>{label}</label>
      <input 
        type="number" 
        name={name}
        min="0"
        value={value}
        onChange={onChange}
        className="w-full bg-zinc-50 border border-zinc-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-bold transition-all text-center"
      />
    </div>
  );
}
