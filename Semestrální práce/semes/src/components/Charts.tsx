import React, { useState, useEffect } from 'react';
import { auth } from '../lib/firebase.ts';
import { Meal } from '../types.ts';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { motion } from 'motion/react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function Charts() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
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

  // Process data for charts
  const mealsByDate = meals.reduce((acc, meal) => {
    acc[meal.date] = (acc[meal.date] || 0) + meal.calories;
    return acc;
  }, {} as Record<string, number>);

  const sortedDates = Object.keys(mealsByDate).sort();
  
  const lineData = {
    labels: sortedDates,
    datasets: [
      {
        label: 'Kalorie (kcal)',
        data: sortedDates.map(date => mealsByDate[date]),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#fff',
        pointBorderColor: '#10b981',
        pointBorderWidth: 2,
        pointRadius: 4,
      }
    ]
  };

  const totalMacros = meals.reduce((acc, m) => {
    acc.p += m.protein;
    acc.s += m.carbs;
    acc.t += m.fat;
    return acc;
  }, { p: 0, s: 0, t: 0 });

  const pieData = {
    labels: ['Proteiny', 'Sacharidy', 'Tuky'],
    datasets: [
      {
        data: [totalMacros.p, totalMacros.s, totalMacros.t],
        backgroundColor: [
          '#3b82f6', // Blue
          '#f59e0b', // Amber
          '#ef4444', // Rose
        ],
        borderWidth: 0,
        hoverOffset: 10
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { family: 'Inter', weight: 'bold' as any, size: 12 }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#f4f4f5' },
        ticks: { font: { family: 'Inter', size: 11, weight: 'bold' as any } }
      },
      x: {
        grid: { display: false },
        ticks: { font: { family: 'Inter', size: 11, weight: 'bold' as any } }
      }
    }
  };

  return (
    <div className="space-y-10 max-w-7xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold text-zinc-900 leading-tight">Dlouhodobé statistiky</h1>
        <p className="text-sm text-zinc-500 font-medium">Vizualizace vašeho pokroku a makronutrientů</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bento-card">
          <h2 className="text-lg font-bold text-zinc-900 mb-8 lowercase tracking-tight">/ vývoj kalorií</h2>
          <Line data={lineData} options={options} />
        </div>

        <div className="bento-card flex flex-col items-center">
          <h2 className="text-lg font-bold text-zinc-900 mb-8 self-start lowercase tracking-tight">/ rozložení makroživin</h2>
          <div className="max-w-[320px] w-full p-4">
            <Doughnut data={pieData} options={{ ...options, scales: undefined }} />
          </div>
        </div>
      </div>
    </div>
  );
}
