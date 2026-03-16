import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../App';
import { HealthMetric, HealthMetricType } from '../types';
import { 
  Heart, 
  Moon, 
  Flame, 
  Plus,
  TrendingUp,
  History,
  Activity,
  Weight
} from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function Saude() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<HealthMetric[]>([]);
  const [activeTab, setActiveTab] = useState<HealthMetricType>('batimentos');
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'healthMetrics'),
      where('uid', '==', user.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMetrics(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HealthMetric)));
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !value) return;

    try {
      await addDoc(collection(db, 'healthMetrics'), {
        uid: user.uid,
        type: activeTab,
        value: Number(value),
        unit: activeTab === 'batimentos' ? 'bpm' : activeTab === 'sono' ? 'hrs' : activeTab === 'peso' ? 'kg' : 'kcal',
        timestamp: serverTimestamp(),
      });
      setValue('');
    } catch (error) {
      console.error("Error adding metric: ", error);
    }
  };

  const filteredMetrics = metrics.filter(m => m.type === activeTab);
  
  const chartData = [...filteredMetrics]
    .slice(0, 7)
    .reverse()
    .map(m => ({
      date: format(m.timestamp?.toDate() || new Date(), 'dd/MM', { locale: ptBR }),
      value: m.value
    }));

  const tabs = [
    { id: 'batimentos', label: 'Batimentos', icon: Heart, color: 'text-red-500', bg: 'bg-red-50', barColor: '#ef4444' },
    { id: 'sono', label: 'Sono', icon: Moon, color: 'text-indigo-500', bg: 'bg-indigo-50', barColor: '#6366f1' },
    { id: 'calorias', label: 'Calorias', icon: Flame, color: 'text-orange-500', bg: 'bg-orange-50', barColor: '#f97316' },
    { id: 'peso', label: 'Peso', icon: Weight, color: 'text-emerald-500', bg: 'bg-emerald-50', barColor: '#10b981' },
  ];

  const activeTabData = tabs.find(t => t.id === activeTab)!;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Saúde & Bem-estar</h1>
        <p className="text-zinc-500">Monitore seus sinais vitais e hábitos diários.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 p-1 bg-zinc-100 rounded-2xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as HealthMetricType)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
              activeTab === tab.id 
                ? "bg-white text-zinc-900 shadow-sm" 
                : "text-zinc-500 hover:text-zinc-700"
            )}
          >
            <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? tab.color : "text-zinc-400")} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Input Card */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm h-fit">
          <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-500" />
            Registrar {activeTabData.label}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">
                Valor ({activeTab === 'batimentos' ? 'bpm' : activeTab === 'sono' ? 'horas' : activeTab === 'peso' ? 'kg' : 'kcal'})
              </label>
              <div className="relative">
                <input 
                  type="number" 
                  step="0.1"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-xl font-bold"
                  placeholder="0.0"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 font-medium uppercase text-xs">
                  {activeTab === 'batimentos' ? 'bpm' : activeTab === 'sono' ? 'hrs' : activeTab === 'peso' ? 'kg' : 'kcal'}
                </div>
              </div>
            </div>
            <button 
              type="submit"
              className={cn(
                "w-full py-3 rounded-xl text-white font-bold shadow-sm transition-all",
                activeTab === 'batimentos' ? 'bg-red-500 hover:bg-red-600' : 
                activeTab === 'sono' ? 'bg-indigo-500 hover:bg-indigo-600' : 
                activeTab === 'peso' ? 'bg-emerald-500 hover:bg-emerald-600' : 
                'bg-orange-500 hover:bg-orange-600'
              )}
            >
              Salvar Registro
            </button>
          </form>
        </div>

        {/* Chart Card */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              Tendência Semanal
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.length > 0 ? chartData : [{date: 'Seg', value: 0}, {date: 'Ter', value: 0}, {date: 'Qua', value: 0}, {date: 'Qui', value: 0}, {date: 'Sex', value: 0}, {date: 'Sab', value: 0}, {date: 'Dom', value: 0}]}>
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
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={activeTabData.barColor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
        <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
          <History className="w-5 h-5 text-emerald-500" />
          Histórico Recente
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left border-b border-zinc-100">
                <th className="pb-4 font-medium text-zinc-400 text-sm uppercase tracking-wider">Data</th>
                <th className="pb-4 font-medium text-zinc-400 text-sm uppercase tracking-wider">Hora</th>
                <th className="pb-4 font-medium text-zinc-400 text-sm uppercase tracking-wider">Valor</th>
                <th className="pb-4 font-medium text-zinc-400 text-sm uppercase tracking-wider">Unidade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {filteredMetrics.length > 0 ? filteredMetrics.map((m) => (
                <tr key={m.id} className="group hover:bg-zinc-50 transition-colors">
                  <td className="py-4 text-zinc-900 font-medium">
                    {format(m.timestamp?.toDate() || new Date(), "d 'de' MMMM", { locale: ptBR })}
                  </td>
                  <td className="py-4 text-zinc-500">
                    {format(m.timestamp?.toDate() || new Date(), "HH:mm")}
                  </td>
                  <td className="py-4 font-bold text-zinc-900">
                    {m.value}
                  </td>
                  <td className="py-4">
                    <span className={cn("px-2 py-1 rounded-lg text-xs font-bold uppercase", activeTabData.bg, activeTabData.color)}>
                      {m.unit}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-zinc-400">
                    Nenhum registro encontrado para {activeTabData.label}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
