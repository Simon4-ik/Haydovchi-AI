import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { TrendingUp, Calendar, Target, Award, ChevronLeft, Star, ChevronRight } from 'lucide-react';
import { collection, query, orderBy, limit, onSnapshot, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { TestResult, UserProgress } from '../types';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import PageWrapper from '../components/PageWrapper';

export default function ProgressPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [history, setHistory] = useState<TestResult[]>([]);
  const [progress, setProgress] = useState<UserProgress | null>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'users', user.uid, 'history'), orderBy('date', 'desc'), limit(10));
    const unsubscribeHistory = onSnapshot(q, (snapshot) => {
      setHistory(snapshot.docs.map(doc => doc.data() as TestResult).reverse());
    });

    const unsubscribeProgress = onSnapshot(doc(db, 'users', user.uid, 'progress', 'current'), (doc) => {
      if (doc.exists()) {
        setProgress(doc.data() as UserProgress);
      }
    });

    return () => {
      unsubscribeHistory();
      unsubscribeProgress();
    };
  }, [user]);

  const chartData = history.map(item => ({
    date: new Date(item.date).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' }),
    score: Math.round((item.score / item.totalQuestions) * 100)
  }));

  return (
    <PageWrapper className="bg-slate-50 pb-20 selection:bg-primary/20">
      <header className="bg-white border-b border-slate-100 px-4 h-20 sticky top-0 z-30 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full hover:bg-slate-100"
            onClick={() => navigate('/dashboard')}
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
          <div className="flex flex-col">
            <div className="text-xs font-black uppercase tracking-widest text-slate-400">Statistika</div>
            <h1 className="text-xl font-display font-bold text-slate-900">Mening natijalarim</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-8 md:pt-12 space-y-10">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden group">
            <CardContent className="p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Target className="w-8 h-8 text-primary" />
              </div>
              <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Tayyorgarlik</div>
              <div className="text-4xl font-black text-slate-900">{progress?.readinessScore || 0}%</div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden group">
            <CardContent className="p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-success/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Award className="w-8 h-8 text-success" />
              </div>
              <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Testlar</div>
              <div className="text-4xl font-black text-slate-900">{history.length}</div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden group">
            <CardContent className="p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-yellow-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Star className="w-8 h-8 text-yellow-600" />
              </div>
              <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Eng yuqori</div>
              <div className="text-4xl font-black text-slate-900">
                {history.length > 0 ? Math.max(...history.map(h => h.score)) : 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Growth Chart */}
        <Card className="border-none shadow-2xl rounded-[3rem] bg-white overflow-hidden">
          <CardHeader className="p-10 pb-0">
            <CardTitle className="text-2xl font-bold flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-primary" />
              O'sish dinamikasi
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 md:p-10">
            <div className="h-80 w-full relative">
              {chartData.length > 0 ? (
                <div className="absolute inset-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="date" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 600}} 
                        dy={10}
                      />
                      <YAxis 
                        domain={[0, 100]} 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 600}} 
                        dx={-10}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: '24px', 
                          border: 'none', 
                          boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)',
                          padding: '12px 16px'
                        }}
                        itemStyle={{ color: '#2563eb', fontWeight: '900', fontSize: '16px' }}
                        labelStyle={{ fontWeight: '700', color: '#64748b', marginBottom: '4px' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#2563eb" 
                        strokeWidth={4} 
                        fillOpacity={1} 
                        fill="url(#colorScore)" 
                        animationDuration={1200}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-2">
                  <TrendingUp className="w-10 h-10 opacity-10" />
                  <span className="text-sm font-bold uppercase tracking-widest opacity-30">Ma'lumotlar kam</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* History List */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-2xl font-bold text-slate-900">Oxirgi testlar</h3>
            <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Tarix</span>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {history.length > 0 ? (
              history.slice().reverse().map((test, i) => (
                <div key={i} className="card-soft p-6 flex items-center justify-between group">
                  <div className="flex items-center gap-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl ${
                      test.score >= 16 ? 'bg-success/10 text-success' : 'bg-error/10 text-error'
                    }`}>
                      {test.score}
                    </div>
                    <div>
                      <div className="font-bold text-lg text-slate-900">
                        {test.score} / {test.totalQuestions} ball
                      </div>
                      <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
                        <Calendar className="w-4 h-4" />
                        {new Date(test.date).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border-none ${
                      test.score >= 16 ? 'bg-success text-white' : 'bg-error text-white'
                    }`}>
                      {test.score >= 16 ? "O'tdi" : "O'tmadi"}
                    </Badge>
                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100" onClick={() => navigate('/results', { state: { result: test, questions: [], answers: {} } })}>
                      <ChevronRight className="w-6 h-6 text-slate-300" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="card-soft p-16 text-center border-dashed border-2">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Calendar className="w-10 h-10 text-slate-300" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">Hali testlar yo'q</h4>
                <p className="text-slate-500 max-w-xs mx-auto">
                  Imtihon topshirishni boshlang va natijalaringizni shu yerda kuzatib boring.
                </p>
                <Button className="mt-8 btn-large" onClick={() => navigate('/exam')}>
                  Birinchi testni boshlash
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>
    </PageWrapper>
  );
}
