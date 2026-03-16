import React, { useEffect, useState } from 'react';
import { collection, query, onSnapshot, addDoc, serverTimestamp, updateDoc, doc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../App';
import { Challenge } from '../types';
import { 
  Users, 
  Trophy, 
  Plus, 
  ChevronRight, 
  Calendar,
  UserPlus,
  Flame,
  CheckCircle2
} from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Social() {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'challenges'), orderBy('startDate', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChallenges(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Challenge)));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const joinChallenge = async (challengeId: string) => {
    if (!user) return;
    const challengeRef = doc(db, 'challenges', challengeId);
    await updateDoc(challengeRef, {
      participants: arrayUnion(user.uid)
    });
  };

  // Mock friends for UI
  const mockFriends = [
    { name: 'Ana Silva', avatar: 'https://i.pravatar.cc/150?u=ana', status: 'Correndo agora', active: true },
    { name: 'João Santos', avatar: 'https://i.pravatar.cc/150?u=joao', status: 'Há 2 horas', active: false },
    { name: 'Maria Oliveira', avatar: 'https://i.pravatar.cc/150?u=maria', status: 'Treinou hoje', active: false },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Comunidade</h1>
          <p className="text-zinc-500">Desafie seus amigos e participe de eventos.</p>
        </div>
        <button className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-medium transition-all shadow-sm flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Criar Desafio
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Challenges Section */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-emerald-500" />
            Desafios Ativos
          </h3>
          
          <div className="grid gap-4">
            {challenges.length > 0 ? challenges.map((challenge) => {
              const isParticipant = challenge.participants?.includes(user?.uid || '');
              return (
                <motion.div
                  key={challenge.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md transition-all group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xl font-bold text-zinc-900">{challenge.title}</h4>
                      <p className="text-zinc-500 text-sm mt-1">{challenge.description}</p>
                    </div>
                    <div className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                      {challenge.status}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 text-sm text-zinc-500 mb-6">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {format(challenge.startDate?.toDate() || new Date(), "d 'de' MMM", { locale: ptBR })} - {format(challenge.endDate?.toDate() || new Date(), "d 'de' MMM", { locale: ptBR })}
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      {challenge.participants?.length || 0} participantes
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map((i) => (
                        <img key={i} src={`https://i.pravatar.cc/100?u=${i}`} className="w-8 h-8 rounded-full border-2 border-white" alt="Participant" />
                      ))}
                      <div className="w-8 h-8 rounded-full bg-zinc-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-zinc-400">
                        +{(challenge.participants?.length || 0)}
                      </div>
                    </div>

                    {isParticipant ? (
                      <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm bg-emerald-50 px-4 py-2 rounded-xl">
                        <CheckCircle2 className="w-4 h-4" />
                        Participando
                      </div>
                    ) : (
                      <button 
                        onClick={() => joinChallenge(challenge.id!)}
                        className="bg-zinc-900 hover:bg-zinc-800 text-white px-6 py-2 rounded-xl font-bold text-sm transition-all"
                      >
                        Participar
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            }) : (
              <div className="bg-white p-12 rounded-2xl border border-dashed border-zinc-300 text-center">
                <Trophy className="w-12 h-12 text-zinc-200 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-zinc-900">Nenhum desafio no momento</h4>
                <p className="text-zinc-500 mt-1">Fique atento para novos eventos da comunidade.</p>
              </div>
            )}
          </div>
        </div>

        {/* Friends Sidebar */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-500" />
              Amigos
            </h3>
            <button className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
              <UserPlus className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <div className="divide-y divide-zinc-50">
              {mockFriends.map((friend) => (
                <div key={friend.name} className="p-4 flex items-center justify-between hover:bg-zinc-50 transition-colors cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img src={friend.avatar} className="w-10 h-10 rounded-full" alt={friend.name} />
                      {friend.active && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-zinc-900 text-sm">{friend.name}</p>
                      <p className="text-xs text-zinc-500">{friend.status}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-300" />
                </div>
              ))}
            </div>
            <button className="w-full py-3 text-sm font-bold text-zinc-500 hover:text-emerald-600 transition-colors bg-zinc-50/50">
              Ver todos os amigos
            </button>
          </div>

          {/* Leaderboard Preview */}
          <div className="bg-zinc-900 rounded-2xl p-6 text-white">
            <h4 className="font-bold flex items-center gap-2 mb-4">
              <Flame className="w-5 h-5 text-orange-500" />
              Ranking Semanal
            </h4>
            <div className="space-y-4">
              {[
                { name: 'Você', score: '2.4k', rank: 1 },
                { name: 'Ana Silva', score: '2.1k', rank: 2 },
                { name: 'João Santos', score: '1.8k', rank: 3 },
              ].map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-zinc-500 font-bold text-sm w-4">{item.rank}</span>
                    <span className="font-medium text-sm">{item.name}</span>
                  </div>
                  <span className="font-bold text-emerald-400 text-sm">{item.score} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper for orderBy (missing in previous thought)
import { orderBy } from 'firebase/firestore';
