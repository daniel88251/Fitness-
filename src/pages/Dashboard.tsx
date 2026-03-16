import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../App';
import { Workout, HealthMetric } from '../types';
import { 
  Activity, 
  Flame, 
  Timer, 
  MapPin, 
  Heart, 
  Moon, 
  Plus,
  TrendingUp,
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Dashboard() {
  const { user } = useAuth();
  const [recentWorkouts, setRecentWorkouts] = useState<Workout[]>([]);
  const [metrics, setMetrics] = useState<HealthMetric[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const workoutsQuery = query(
      collection(db, 'workouts'),
      where('uid', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(5)
    );

    const metricsQuery = query(
      collection(db, 'healthMetrics'),
      where('uid', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(20)
    );

    const unsubWorkouts = onSnapshot(workoutsQuery, (snapshot) => {
      setRecentWorkouts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Workout)));
    });

    const unsubMetrics = onSnapshot(metricsQuery, (snapshot) => {
      setMetrics(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HealthMetric)));
      setLoading(false);
    });

    return () => {
      unsubWorkouts();
      unsubMetrics();
    };
  }, [user]);

  const stats = [
    { label: 'Calorias Hoje', value: '450', unit: 'kcal', icon: Flame, color: 'text-orange-500', bg: 'bg-orange-50' },
    { label: 'Tempo Ativo', value: '45', unit: 'min', icon: Timer, color: 'text-blue-500', bg: 'bg-blue-50' },
    { label: 'Batimentos', value: '72', unit: 'bpm', icon: Heart, color: 'text-red-500', bg: 'bg-red-50' },
    { label: 'Sono', value: '7.5', unit: 'hrs', icon: Moon, color: 'text-indigo-500', bg: 'bg-indigo-50' },
  ];

  const chartData = metrics
    .filter(m => m.type === 'calorias')
    .slice(0, 7)
    .reverse()
    .map(m => ({
      date: format(m.timestamp?.toDate() || new Date(), 'dd/MM', { locale: ptBR }),
      value: m.value
    }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Olá, {user?.displayName?.split(' ')[0]}! 👋</h1>
          <p className="text-zinc-500 mt-1">Aqui está o resumo da sua atividade hoje.</p>
        </div>
        <button className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-medium transition-all shadow-sm shadow-emerald-200">
          <Plus className="w-5 h-5" />
          Novo Treino
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm"
          >
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-4", stat.bg)}>
              <stat.icon className={cn("w-6 h-6", stat.color)} />
            </div>
            <p className="text-sm font-medium text-zinc-500">{stat.label}</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-bold text-zinc-900">{stat.value}</span>
              <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">{stat.unit}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Activity Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              Consumo de Calorias
            </h3>
            <select className="text-sm border-none bg-zinc-50 rounded-lg px-2 py-1 focus:ring-0 text-zinc-600">
              <option>Últimos 7 dias</option>
              <option>Últimos 30 dias</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.length > 0 ? chartData : [{date: 'Seg', value: 400}, {date: 'Ter', value: 300}, {date: 'Qua', value: 600}, {date: 'Qui', value: 800}, {date: 'Sex', value: 500}, {date: 'Sab', value: 900}, {date: 'Dom', value: 700}]}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12}}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12}}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Workouts */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-zinc-900">Treinos Recentes</h3>
            <Link to="/treinos" className="text-sm font-medium text-emerald-600 hover:text-emerald-700">Ver todos</Link>
          </div>
          <div className="space-y-4">
            {recentWorkouts.length > 0 ? recentWorkouts.map((workout) => (
              <div key={workout.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 transition-colors group cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-zinc-100 rounded-lg flex items-center justify-center">
                    <Activity className="w-5 h-5 text-zinc-600" />
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900 capitalize">{workout.type}</p>
                    <p className="text-xs text-zinc-500">{format(workout.timestamp?.toDate() || new Date(), "d 'de' MMM", { locale: ptBR })}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-zinc-900">{workout.duration} min</p>
                  <p className="text-xs text-zinc-500">{workout.calories} kcal</p>
                </div>
              </div>
            )) : (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Activity className="w-6 h-6 text-zinc-300" />
                </div>
                <p className="text-sm text-zinc-500">Nenhum treino registrado ainda.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function for cn (duplicated here for simplicity in separate file, usually in utils)
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
