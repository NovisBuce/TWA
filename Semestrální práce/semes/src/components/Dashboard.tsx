import React, { useState, useEffect } from 'react';
import { auth } from '../lib/firebase.ts';
import { Meal, DailySummary } from '../types.ts';
import { Plus, Download, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { cs } from 'date-fns/locale';

export default function Dashboard() {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);

  const calorieGoal = 2000;
  const caloriesRemaining = Math.max(0, calorieGoal - (summary?.totalCalories || 0));
  const progressPercent = Math.min(100, ((summary?.totalCalories || 0) / calorieGoal) * 100);

  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      const summaryRes = await fetch(`/api/summary?date=${date}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setSummary(await summaryRes.json());

      const mealsRes = await fetch(`/api/meals?date=${date}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setMeals(await mealsRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const changeDate = (days: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    setDate(format(d, 'yyyy-MM-dd'));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-[auto_repeat(6,1fr)] gap-6 max-w-7xl mx-auto">
      {/* Header Card */}
      <div className="bento-card col-span-1 md:col-span-3 flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 px-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 leading-tight">
            Ahoj, {auth.currentUser?.email?.split('@')[0]}! 👋
          </h1>
          <p className="text-sm text-zinc-500 font-medium">
            {format(new Date(date), 'EEEE, d. MMMM yyyy', { locale: cs })}
          </p>
        </div>
        
        <div className="flex items-center gap-4 bg-zinc-100 rounded-2xl p-1.5 border border-zinc-200">
          <button onClick={() => changeDate(-1)} className="p-2 hover:bg-white rounded-xl transition-all hover:shadow-sm">
            <ChevronLeft size={18} />
          </button>
          <div className="flex items-center gap-2 px-3 hover:text-emerald-600 cursor-pointer transition-colors">
            <Calendar size={16} />
            <input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent focus:outline-none text-sm font-semibold cursor-pointer"
            />
          </div>
          <button onClick={() => changeDate(1)} className="p-2 hover:bg-white rounded-xl transition-all hover:shadow-sm">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Daily Goal Card */}
      <div className="bento-card col-span-1 row-span-2 flex flex-col items-center justify-center text-center">
        <h3 className="text-sm font-bold text-zinc-900 mb-6 uppercase tracking-wider">Denní Cíl</h3>
        <div className="relative w-36 h-36">
          <svg className="transform -rotate-90 w-full h-full">
            <circle
              cx="72"
              cy="72"
              r="60"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              className="text-zinc-100"
            />
            <circle
              cx="72"
              cy="72"
              r="60"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={377}
              strokeDashoffset={377 - (377 * progressPercent) / 100}
              strokeLinecap="round"
              className="text-emerald-500 transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-zinc-900">{summary?.totalCalories || 0}</span>
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-tighter">kcal</span>
          </div>
        </div>
        <p className="mt-6 text-sm font-medium text-zinc-500">
          Zbývá <span className="text-emerald-600 font-bold">{caloriesRemaining} kcal</span>
        </p>
      </div>

      {/* Macros Card */}
      <div className="bento-card col-span-1 md:col-span-1 row-span-2 space-y-6">
        <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">Makroživiny</h3>
        <div className="space-y-5">
          <MacroBar label="Proteiny" value={summary?.totalProtein || 0} target={150} color="bg-blue-500" />
          <MacroBar label="Sacharidy" value={summary?.totalCarbs || 0} target={220} color="bg-amber-500" />
          <MacroBar label="Tuky" value={summary?.totalFat || 0} target={65} color="bg-rose-500" />
        </div>
      </div>

      {/* Meal List Card */}
      <div className="bento-card col-span-1 md:col-span-2 row-span-5 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">Dnešní Jídelníček</h3>
          <Link 
            to="/meal/new" 
            className="p-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors"
          >
            <Plus size={20} />
          </Link>
        </div>
        
        <div className="flex-1 space-y-1 overflow-y-auto pr-2 custom-scrollbar">
          {meals.length === 0 ? (
            <div className="h-full flex items-center justify-center text-zinc-400 italic text-sm py-10">
              Dnes jste zatím nic nezapsali...
            </div>
          ) : (
            meals.map((meal) => (
              <div key={meal.id} className="flex items-center justify-between p-4 hover:bg-zinc-50 rounded-2xl transition-colors group">
                <div className="flex flex-col">
                  <span className="font-bold text-zinc-900 text-sm group-hover:text-emerald-600 transition-colors">{meal.name}</span>
                  <span className="text-[10px] text-zinc-400 font-semibold uppercase">{meal.date}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-zinc-900">{meal.calories}</span>
                  <span className="text-[10px] text-zinc-500 ml-1">kcal</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Tip Card */}
      <div className="bento-card col-span-1 md:col-span-2 row-span-2 bg-emerald-500 text-white border-none flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider opacity-80 mb-4">Tip dne</h3>
          <p className="text-lg font-bold leading-snug">
            Nezapomeňte dnes vypít alespoň 2.5 litru vody. Hydratace je klíčová pro metabolismus!
          </p>
        </div>
        <div className="mt-4 font-bold text-sm bg-black/10 w-fit px-3 py-1 rounded-full">
           8 / 10 sklenic 💧
        </div>
      </div>

      <div className="bento-card col-span-1 md:col-span-2 row-span-1 flex items-center justify-between">
         <div className="flex items-center gap-4">
            <div className="bg-zinc-100 p-3 rounded-2xl">
              <Download size={20} className="text-zinc-900" />
            </div>
            <div>
              <p className="text-sm font-bold">Export dat</p>
              <p className="text-[11px] text-zinc-500 font-medium">Stáhněte si vše v CSV</p>
            </div>
         </div>
         <Link to="/admin" className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-emerald-500 transition-colors">
           Přejít do správy
         </Link>
      </div>
    </div>
  );
}

function MacroBar({ label, value, target, color }: { label: string, value: number, target: number, color: string }) {
  const percent = Math.min(100, (value / target) * 100);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[11px] font-bold uppercase tracking-tight">
        <span className="text-zinc-500">{label}</span>
        <span className="text-zinc-900">{value}g / {target}g</span>
      </div>
      <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          className={`h-full ${color} rounded-full`}
        />
      </div>
    </div>
  );
}
