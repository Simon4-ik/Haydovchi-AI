import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Brain, Sparkles, BookOpen, ChevronRight, CheckCircle2, Loader2, Zap, Layers, ListChecks, Timer, Award } from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProgress, Topic, ExamConfig } from '../types';
import { getAIRecommendation } from '../services/geminiService';
import LoadingState from '../components/LoadingState';
import ErrorMessage from '../components/ErrorMessage';
import PageWrapper from '../components/PageWrapper';

export default function PracticePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [aiData, setAiData] = useState<{ recommendation: string; suggestedTopic: Topic; dailyPlan: string[] } | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [activeTab, setActiveTab] = useState<'themes' | 'bilets' | 'marathon'>('themes');

  useEffect(() => {
    if (!user) return;
    const unsubscribe = onSnapshot(doc(db, 'users', user.uid, 'progress', 'current'), (doc) => {
      if (doc.exists()) {
        setProgress(doc.data() as UserProgress);
      }
    });
    return unsubscribe;
  }, [user]);

  useEffect(() => {
    const fetchAi = async () => {
      if (progress && !aiData && !loadingAi) {
        setLoadingAi(true);
        try {
          const data = await getAIRecommendation(progress);
          setAiData(data);
        } catch (error) {
          console.error("AI Error:", error);
        } finally {
          setLoadingAi(false);
        }
      }
    };
    fetchAi();
  }, [progress]);

  const topics: Topic[] = ['Road Signs', 'Priority Rules', 'Penalties', 'Vehicle Equipment', 'First Aid', 'General Rules'];
  
  const bilets = Array.from({ length: 70 }, (_, i) => i + 1);

  const startExam = (config: ExamConfig) => {
    navigate('/exam', { state: { config } });
  };

  return (
    <PageWrapper className="bg-slate-50 pb-20 selection:bg-primary/20">
      <header className="bg-white border-b border-slate-100 px-4 h-20 sticky top-0 z-30 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-black text-xl">H</div>
          <h1 className="text-xl font-display font-bold">Mashg'ulotlar</h1>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => navigate('/dashboard')}
          className="font-bold text-slate-500 hover:text-slate-900"
        >
          Yopish
        </Button>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-8 md:pt-12 space-y-10">
        {/* AI Recommendation Section */}
        <Card className="border-none shadow-2xl rounded-[3rem] bg-slate-900 text-white overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 group-hover:bg-primary/30 transition-colors" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 rounded-full blur-[60px] translate-y-1/2 -translate-x-1/2" />
          
          <CardContent className="p-10 md:p-14 relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-2xl bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <span className="text-sm font-black uppercase tracking-[0.2em] text-primary">AI Shaxsiy Reja</span>
            </div>
            
            {loadingAi ? (
              <div className="flex flex-col items-center justify-center py-12 gap-6">
                <div className="relative">
                  <Loader2 className="w-16 h-16 animate-spin text-primary opacity-20" />
                  <Brain className="w-8 h-8 text-primary absolute inset-0 m-auto animate-pulse" />
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold mb-2">AI tahlil qilmoqda...</div>
                  <p className="text-slate-400 text-sm">Sizning natijalaringiz asosida eng yaxshi reja tuzilmoqda</p>
                </div>
              </div>
            ) : aiData ? (
              <div className="space-y-10">
                <h2 className="text-3xl md:text-4xl font-display font-bold leading-tight">
                  "{aiData.recommendation}"
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Bugungi maqsad</span>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6 flex items-center justify-between">
                      <div className="font-bold text-lg">{aiData.suggestedTopic}</div>
                      <Badge className="bg-primary text-white border-none px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                        Tavsiya
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-success rounded-full" />
                      <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Qadamlar</span>
                    </div>
                    <ul className="space-y-4">
                      {aiData.dailyPlan.map((step, i) => (
                        <li key={i} className="flex items-center gap-4 text-slate-300 font-medium">
                          <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-xs font-black flex-shrink-0">
                            {i + 1}
                          </div>
                          <span className="text-sm leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Button 
                  className="btn-large w-full bg-primary hover:bg-primary/90 text-white shadow-2xl shadow-primary/40 h-16 text-xl" 
                  onClick={() => startExam({ mode: 'topic', topic: aiData.suggestedTopic, questionCount: 20 })}
                >
                  Mashg'ulotni boshlash
                </Button>
              </div>
            ) : (
              <div className="text-center py-12 bg-white/5 rounded-[2rem] border border-white/10">
                <Brain className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 font-medium px-6">
                  Tahlil qilish uchun kamida bitta to'liq imtihon topshirishingiz kerak.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Categories Tabs */}
        <div className="flex p-1 bg-slate-200 rounded-2xl">
          {[
            { id: 'themes', label: 'Mavzular', icon: Layers },
            { id: 'bilets', label: 'Biletlar', icon: ListChecks },
            { id: 'marathon', label: 'Maraton', icon: Zap }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.id 
                  ? 'bg-white text-primary shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Manual Selection Section */}
        <section className="space-y-8">
          {activeTab === 'themes' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {topics.map((topic, i) => (
                <button
                  key={i}
                  onClick={() => startExam({ mode: 'topic', topic, questionCount: 20 })}
                  className="w-full flex items-center justify-between p-6 bg-white rounded-[2rem] border-2 border-transparent shadow-sm hover:shadow-xl hover:border-primary/20 transition-all group relative overflow-hidden"
                >
                  <div className="flex items-center gap-6 relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                      <BookOpen className="w-8 h-8 text-slate-400 group-hover:text-primary transition-colors" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-xl text-slate-900 mb-1">{topic}</div>
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-success rounded-full" />
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">200+ savollar</span>
                      </div>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all relative z-10">
                    <ChevronRight className="w-6 h-6" />
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'bilets' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {bilets.map((bilet) => (
                <button
                  key={bilet}
                  onClick={() => startExam({ mode: 'bilet', biletId: bilet, questionCount: 10 })}
                  className="aspect-square bg-white rounded-3xl border-2 border-slate-100 flex flex-col items-center justify-center gap-2 hover:border-primary hover:shadow-lg transition-all group"
                >
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest group-hover:text-primary">Bilet</div>
                  <div className="text-3xl font-black text-slate-900 group-hover:scale-110 transition-transform">{bilet}</div>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'marathon' && (
            <div className="space-y-6">
              <Card className="border-none shadow-xl rounded-[3rem] bg-gradient-to-br from-blue-600 to-indigo-700 text-white overflow-hidden">
                <CardContent className="p-10 md:p-16 text-center space-y-8">
                  <div className="w-24 h-24 bg-white/20 rounded-[2rem] flex items-center justify-center mx-auto">
                    <Zap className="w-12 h-12 text-yellow-300" />
                  </div>
                  <div className="space-y-4">
                    <h2 className="text-4xl font-black">Bilimlar Maratoni</h2>
                    <p className="text-blue-100 text-lg max-w-md mx-auto">
                      50 ta tasodifiy savol. O'z bilimingizni maksimal darajada sinab ko'ring.
                    </p>
                  </div>
                  <Button 
                    className="btn-large w-full bg-white text-blue-600 hover:bg-blue-50 h-16 text-xl shadow-2xl shadow-blue-900/20"
                    onClick={() => startExam({ mode: 'marathon', questionCount: 50 })}
                  >
                    Maratonni boshlash
                  </Button>
                </CardContent>
              </Card>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card-soft p-8 flex items-center gap-6">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
                    <Timer className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <div className="font-bold text-lg">50 daqiqa</div>
                    <div className="text-sm text-slate-500">Vaqt chegarasi</div>
                  </div>
                </div>
                <div className="card-soft p-8 flex items-center gap-6">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center">
                    <Award className="w-6 h-6 text-purple-500" />
                  </div>
                  <div>
                    <div className="font-bold text-lg">Maksimal ball</div>
                    <div className="text-sm text-slate-500">50 ball to'plash imkoni</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </PageWrapper>
  );
}
