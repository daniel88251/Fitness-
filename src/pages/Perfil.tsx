import React, { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../App';
import { UserProfile } from '../types';
import { 
  User as UserIcon, 
  Mail, 
  Weight, 
  Ruler, 
  Target,
  Settings,
  Bell,
  Shield,
  Save,
  CheckCircle2,
  Flame,
  Activity as ActivityIcon,
  TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Perfil() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'dados' | 'metas' | 'config'>('dados');

  // Form state
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [stepGoal, setStepGoal] = useState('');
  const [calorieGoal, setCalorieGoal] = useState('');

  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        setProfile(data);
        setWeight(data.weight?.toString() || '');
        setHeight(data.height?.toString() || '');
        setStepGoal(data.dailyStepGoal?.toString() || '10000');
        setCalorieGoal(data.dailyCalorieGoal?.toString() || '2000');
      }
      setLoading(false);
    };

    fetchProfile();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    try {
      const docRef = doc(db, 'users', user.uid);
      await updateDoc(docRef, {
        weight: Number(weight),
        height: Number(height),
        dailyStepGoal: Number(stepGoal),
        dailyCalorieGoal: Number(calorieGoal),
      });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Error updating profile: ", error);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'dados', label: 'Dados Pessoais', icon: UserIcon },
    { id: 'metas', label: 'Metas Diárias', icon: Target },
    { id: 'config', label: 'Configurações', icon: Settings },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="relative">
            <img 
              src={user?.photoURL || 'https://i.pravatar.cc/150'} 
              className="w-24 h-24 rounded-2xl border-4 border-white shadow-sm object-cover" 
              alt="Profile" 
            />
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 border-4 border-zinc-50 rounded-xl flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">{user?.displayName}</h1>
            <p className="text-zinc-500 flex items-center gap-2 mt-1">
              <Mail className="w-4 h-4" />
              {user?.email}
            </p>
          </div>
        </div>
        
        <div className="flex gap-2 p-1 bg-zinc-100 rounded-2xl w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === tab.id 
                  ? "bg-white text-zinc-900 shadow-sm" 
                  : "text-zinc-500 hover:text-zinc-700"
              )}
            >
              <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-emerald-500" : "text-zinc-400")} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
        <form onSubmit={handleSave} className="p-8">
          <div className="min-h-[300px]">
            {activeTab === 'dados' && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Peso Atual (kg)</label>
                    <div className="relative">
                      <Weight className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-300" />
                      <input 
                        type="number" 
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-zinc-50 border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 font-bold text-lg transition-all"
                        placeholder="0.0"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Altura (cm)</label>
                    <div className="relative">
                      <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-300" />
                      <input 
                        type="number" 
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-zinc-50 border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 font-bold text-lg transition-all"
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <h4 className="font-bold text-emerald-900 flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5" />
                    Dica de Saúde
                  </h4>
                  <p className="text-emerald-700 text-sm leading-relaxed">
                    Mantenha seus dados físicos atualizados para que possamos calcular suas necessidades calóricas com maior precisão.
                  </p>
                </div>
              </motion.div>
            )}

            {activeTab === 'metas' && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Meta de Passos Diários</label>
                    <div className="relative">
                      <ActivityIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-300" />
                      <input 
                        type="number" 
                        value={stepGoal}
                        onChange={(e) => setStepGoal(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-zinc-50 border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 font-bold text-lg transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Meta de Calorias Diárias</label>
                    <div className="relative">
                      <Flame className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-300" />
                      <input 
                        type="number" 
                        value={calorieGoal}
                        onChange={(e) => setCalorieGoal(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-zinc-50 border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 font-bold text-lg transition-all"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'config' && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                {[
                  { label: 'Notificações Push', icon: Bell, desc: 'Receba lembretes de treinos e desafios.' },
                  { label: 'Perfil Público', icon: Shield, desc: 'Permitir que outros usuários vejam seu progresso.' },
                  { label: 'Sincronização Automática', icon: Settings, desc: 'Sincronizar dados com outros dispositivos.' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-4 rounded-2xl border border-zinc-100 hover:bg-zinc-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-zinc-100 rounded-xl flex items-center justify-center">
                        <item.icon className="w-5 h-5 text-zinc-500" />
                      </div>
                      <div>
                        <p className="font-bold text-zinc-900">{item.label}</p>
                        <p className="text-xs text-zinc-500">{item.desc}</p>
                      </div>
                    </div>
                    <div className="w-12 h-6 bg-zinc-200 rounded-full relative cursor-pointer">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          <div className="mt-12 pt-8 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-emerald-600 font-bold">
              <AnimatePresence>
                {showSuccess && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center gap-2"
                  >
                    <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    Alterações salvas!
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button 
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white px-10 py-4 rounded-2xl font-bold shadow-lg shadow-zinc-200 transition-all flex items-center justify-center gap-3 active:scale-95"
            >
              {saving ? (
                <ActivityIcon className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Salvar Alterações
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
