import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Progress } from '../../components/ui/progress';
import { Play, Brain, BookOpen, TrendingUp, Star, ChevronRight, Zap } from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProgress, ExamConfig } from '../types';
import LoadingState from '../components/LoadingState';
import PageWrapper from '../components/PageWrapper';

export default function Dashboard() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);

  const startExam = (config: ExamConfig) => {
    navigate('/exam', { state: { config } });
  };

  useEffect(() => {
    if (!user) return;
    const unsubscribe = onSnapshot(doc(db, 'users', user.uid, 'progress', 'current'), (doc) => {
      if (doc.exists()) {
        setProgress(doc.data() as UserProgress);
      } else {
        setProgress({
          uid: user.uid,
          readinessScore: 0,
          testHistory: [],
          dailyGoalReached: false
        });
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [user]);

  const readinessScore = progress?.readinessScore || 0;

  if (loading) {
    return <LoadingState fullScreen message="Ma'lumotlar yuklanmoqda..." />;
  }

  return (
    <PageWrapper className="bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-black text-xl">H</div>
            <h1 className="text-2xl font-display font-bold hidden sm:block">Haydovchi AI</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-bold">{profile?.displayName}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">O'quvchi</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-white shadow-sm overflow-hidden">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`} alt="avatar" referrerPolicy="no-referrer" />
            </div>
            <Button variant="ghost" size="sm" onClick={logout} className="text-slate-400 hover:text-error">
              Chiqish
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-8 space-y-8">
        {/* Hero Progress Card */}
        <section className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 text-white p-8 md:p-12 shadow-2xl">
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-3xl md:text-5xl font-display font-extrabold mb-4 leading-tight">
                Tayyorgarlik darajangiz: <span className="text-blue-400">{readinessScore}%</span>
              </h2>
              <p className="text-slate-400 text-lg mb-8 max-w-md">
                {readinessScore < 30 ? "Hali ko'p o'rganishimiz kerak. Keling, bugun bitta test topshiramiz!" : 
                 readinessScore < 70 ? "Yaxshi ketyapsiz! Zaif mavzular ustida ko'proq ishlang." :
                 "Siz deyarli tayyorsiz! Imtihonni topshirish vaqti keldi."}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  className="btn-large bg-blue-500 hover:bg-blue-600 shadow-xl shadow-blue-500/20 flex-1"
                  onClick={() => startExam({ mode: 'standard', questionCount: 20 })}
                >
                  <Play className="w-6 h-6 mr-2 fill-current" />
                  Imtihon (20 savol)
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="btn-large bg-white/10 border-white/20 text-white hover:bg-white/20 flex-1"
                  onClick={() => startExam({ mode: 'marathon', questionCount: 50 })}
                >
                  <Zap className="w-6 h-6 mr-2 text-yellow-400" />
                  Maraton (50 savol)
                </Button>
              </div>
            </div>
            
            <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="50%" cy="50%" r="45%"
                  className="stroke-slate-800 fill-none"
                  strokeWidth="10"
                />
                <circle
                  cx="50%" cy="50%" r="45%"
                  className="stroke-blue-500 fill-none transition-all duration-1000 ease-out"
                  strokeWidth="10"
                  strokeDasharray={`${2 * Math.PI * 45}`}
                  strokeDashoffset={`${2 * Math.PI * 45 * (1 - readinessScore / 100)}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl md:text-6xl font-black">{readinessScore}</span>
                <span className="text-xs md:text-sm font-bold text-slate-400 uppercase tracking-widest">ball</span>
              </div>
            </div>
          </div>
          
          {/* Background pattern */}
          <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 pointer-events-none">
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500 via-transparent to-transparent" />
          </div>
        </section>

        {/* Quick Actions */}
        <section className="space-y-6">
          <h3 className="text-2xl font-bold flex items-center gap-3">
            <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
            Tezkor harakatlar
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/practice')}
              className="card-soft p-6 flex items-center gap-5 text-left group"
            >
              <div className="w-14 h-14 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Brain className="w-7 h-7" />
              </div>
              <div>
                <div className="font-bold text-lg">Mashg'ulot</div>
                <div className="text-sm text-slate-500">Biletlar va maraton</div>
              </div>
              <ChevronRight className="ml-auto w-6 h-6 text-slate-300" />
            </button>

            <button
              onClick={() => navigate('/progress')}
              className="card-soft p-6 flex items-center gap-5 text-left group"
            >
              <div className="w-14 h-14 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <TrendingUp className="w-7 h-7" />
              </div>
              <div>
                <div className="font-bold text-lg">Mening natijalarim</div>
                <div className="text-sm text-slate-500">O'sish dinamikasini ko'rish</div>
              </div>
              <ChevronRight className="ml-auto w-6 h-6 text-slate-300" />
            </button>
          </div>
        </section>

        {/* Daily Goal */}
        <section className="card-soft p-8 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-10 h-10 text-primary" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h4 className="text-xl font-bold mb-2">Kunlik maqsad</h4>
              <p className="text-slate-600 font-medium">Bugun kamida 2 ta test topshirib, 40 ta savolga javob bering.</p>
            </div>
            <div className="w-full md:w-48 space-y-2">
              <div className="flex justify-between text-sm font-bold">
                <span>Progress</span>
                <span>45%</span>
              </div>
              <Progress value={45} className="h-3 bg-white" />
            </div>
          </div>
        </section>
      </main>
    </PageWrapper>
  );
}
