import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../App';
import { Workout, HealthMetric } from '../types';
import { 
  TrendingUp, 
  Calendar, 
  Award, 
  Target,
  ChevronRight,
  Activity,
  Flame,
  Timer,
  Navigation
} from 'lucide-react';
import { motion } from 'motion/react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function Progresso() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [metrics, setMetrics] = useState<HealthMetric[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const unsubWorkouts = onSnapshot(
      query(collection(db, 'workouts'), where('uid', '==', user.uid), orderBy('timestamp', 'desc')),
      (snapshot) => setWorkouts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Workout)))
    );

    const unsubMetrics = onSnapshot(
      query(collection(db, 'healthMetrics'), where('uid', '==', user.uid), orderBy('timestamp', 'desc')),
      (snapshot) => {
        setMetrics(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HealthMetric)));
        setLoading(false);
      }
    );

    return () => {
      unsubWorkouts();
      unsubMetrics();
    };
  }, [user]);

  // Calculate stats
  const totalWorkouts = workouts.length;
  const totalDuration = workouts.reduce((acc, w) => acc + w.duration, 0);
  const totalCalories = workouts.reduce((acc, w) => acc + (w.calories || 0), 0);

  const workoutDistribution = [
    { name: 'Corrida', value: workouts.filter(w => w.type === 'corrida').length },
    { name: 'Caminhada', value: workouts.filter(w => w.type === 'caminhada').length },
    { name: 'Ciclismo', value: workouts.filter(w => w.type === 'ciclismo').length },
  ].filter(d => d.value > 0);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b'];

  const monthlyData = eachDayOfInterval({
    start: startOfMonth(new Date()),
    end: endOfMonth(new Date())
  }).map(date => {
    const dayWorkouts = workouts.filter(w => isSameDay(w.timestamp?.toDate() || new Date(), date));
    return {
      day: format(date, 'd'),
      duration: dayWorkouts.reduce((acc, w) => acc + w.duration, 0)
    };
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Seu Progresso</h1>
        <p className="text-zinc-500">Visualize sua evolução e conquistas.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-zinc-500 font-medium">Total de Treinos</p>
            <p className="text-2xl font-bold text-zinc-900">{totalWorkouts}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
            <Timer className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-zinc-500 font-medium">Minutos Ativos</p>
            <p className="text-2xl font-bold text-zinc-900">{totalDuration}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-zinc-500 font-medium">Calorias Queimadas</p>
            <p className="text-2xl font-bold text-zinc-900">{totalCalories}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Monthly Activity Chart */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-500" />
            Atividade este Mês (minutos)
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <Tooltip />
                <Area type="monotone" dataKey="duration" stroke="#10b981" fillOpacity={1} fill="url(#colorDuration)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Workout Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-500" />
            Distribuição de Treinos
          </h3>
          <div className="h-[300px] w-full flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={workoutDistribution.length > 0 ? workoutDistribution : [{name: 'Sem dados', value: 1}]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {workoutDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                  {workoutDistribution.length === 0 && <Cell fill="#f1f5f9" />}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 pr-8">
              {workoutDistribution.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-sm font-medium text-zinc-600">{d.name}</span>
                  <span className="text-sm font-bold text-zinc-900">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
        <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-500" />
          Suas Conquistas
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { title: 'Primeiro Treino', desc: 'Completou sua primeira atividade', icon: Award, unlocked: totalWorkouts >= 1 },
            { title: 'Consistente', desc: '5 treinos registrados', icon: TrendingUp, unlocked: totalWorkouts >= 5 },
            { title: 'Atleta', desc: '10 treinos registrados', icon: Activity, unlocked: totalWorkouts >= 10 },
            { title: 'Maratonista', desc: 'Correu mais de 42km total', icon: Navigation, unlocked: workouts.filter(w => w.type === 'corrida').reduce((acc, w) => acc + (w.distance || 0), 0) >= 42 },
          ].map((achievement) => (
            <div key={achievement.title} className={cn(
              "p-4 rounded-2xl border text-center transition-all",
              achievement.unlocked ? "bg-emerald-50 border-emerald-100" : "bg-zinc-50 border-zinc-100 grayscale opacity-50"
            )}>
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3",
                achievement.unlocked ? "bg-emerald-500 text-white" : "bg-zinc-200 text-zinc-400"
              )}>
                <achievement.icon className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-zinc-900 text-sm">{achievement.title}</h4>
              <p className="text-xs text-zinc-500 mt-1">{achievement.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
