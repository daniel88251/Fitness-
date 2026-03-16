import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../App';
import { Workout, WorkoutType } from '../types';
import { 
  Activity, 
  Plus, 
  Trash2, 
  Clock, 
  Navigation, 
  Flame,
  Search,
  Filter,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Treinos() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form state
  const [type, setType] = useState<WorkoutType>('corrida');
  const [duration, setDuration] = useState('');
  const [distance, setDistance] = useState('');
  const [calories, setCalories] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'workouts'),
      where('uid', '==', user.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setWorkouts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Workout)));
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      await addDoc(collection(db, 'workouts'), {
        uid: user.uid,
        type,
        duration: Number(duration),
        distance: distance ? Number(distance) : null,
        calories: calories ? Number(calories) : null,
        notes,
        timestamp: serverTimestamp(),
      });
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error adding workout: ", error);
    }
  };

  const resetForm = () => {
    setType('corrida');
    setDuration('');
    setDistance('');
    setCalories('');
    setNotes('');
  };

  const deleteWorkout = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este treino?')) {
      await deleteDoc(doc(db, 'workouts', id));
    }
  };

  const getIcon = (type: WorkoutType) => {
    switch (type) {
      case 'corrida': return <Activity className="w-5 h-5" />;
      case 'caminhada': return <Activity className="w-5 h-5" />;
      case 'ciclismo': return <Activity className="w-5 h-5" />;
      default: return <Activity className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Seus Treinos</h1>
          <p className="text-zinc-500">Acompanhe seu histórico de atividades físicas.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-medium transition-all shadow-sm flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Registrar Treino
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-4 items-center bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Buscar treinos..." 
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex gap-2">
          {['Todos', 'Corrida', 'Caminhada', 'Ciclismo'].map((f) => (
            <button key={f} className="px-3 py-1.5 text-sm font-medium rounded-lg hover:bg-zinc-100 text-zinc-600">
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Workouts List */}
      <div className="grid gap-4">
        {loading ? (
          <div className="text-center py-12">
            <Activity className="w-8 h-8 text-emerald-500 animate-spin mx-auto" />
          </div>
        ) : workouts.length > 0 ? (
          workouts.map((workout) => (
            <motion.div
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              key={workout.id}
              className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                  {getIcon(workout.type)}
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 capitalize">{workout.type}</h3>
                  <p className="text-sm text-zinc-500">
                    {format(workout.timestamp?.toDate() || new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 md:gap-12">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-zinc-400" />
                  <div>
                    <p className="text-xs text-zinc-400 font-medium uppercase">Duração</p>
                    <p className="font-bold text-zinc-900">{workout.duration} min</p>
                  </div>
                </div>
                {workout.distance && (
                  <div className="flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-zinc-400" />
                    <div>
                      <p className="text-xs text-zinc-400 font-medium uppercase">Distância</p>
                      <p className="font-bold text-zinc-900">{workout.distance} km</p>
                    </div>
                  </div>
                )}
                {workout.calories && (
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-zinc-400" />
                    <div>
                      <p className="text-xs text-zinc-400 font-medium uppercase">Calorias</p>
                      <p className="font-bold text-zinc-900">{workout.calories} kcal</p>
                    </div>
                  </div>
                )}
              </div>

              <button 
                onClick={() => deleteWorkout(workout.id!)}
                className="p-2 text-zinc-400 hover:text-red-500 transition-colors self-end md:self-center"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </motion.div>
          ))
        ) : (
          <div className="bg-white py-16 rounded-2xl border border-dashed border-zinc-300 text-center">
            <Activity className="w-12 h-12 text-zinc-200 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-zinc-900">Nenhum treino ainda</h3>
            <p className="text-zinc-500 mt-1">Comece sua jornada registrando seu primeiro treino.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-zinc-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden"
            >
              <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-zinc-900">Registrar Novo Treino</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
                  <X className="w-5 h-5 text-zinc-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Tipo de Atividade</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['corrida', 'caminhada', 'ciclismo'] as WorkoutType[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setType(t)}
                        className={cn(
                          "py-2 px-3 rounded-xl text-sm font-medium border transition-all capitalize",
                          type === t 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-600" 
                            : "bg-white border-zinc-200 text-zinc-600 hover:border-emerald-200"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Duração (min)</label>
                    <input 
                      type="number" 
                      required
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full px-4 py-2 bg-zinc-50 border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Distância (km)</label>
                    <input 
                      type="number" 
                      step="0.1"
                      value={distance}
                      onChange={(e) => setDistance(e.target.value)}
                      className="w-full px-4 py-2 bg-zinc-50 border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Calorias Estimadas</label>
                  <input 
                    type="number" 
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    className="w-full px-4 py-2 bg-zinc-50 border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Notas</label>
                  <textarea 
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-2 bg-zinc-50 border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                    placeholder="Como foi o treino?"
                  />
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl shadow-sm transition-all"
                  >
                    Salvar Treino
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
