import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Bilet, Question } from '../types';
import { loadBank } from '../lib/questions';
import LoadingState from '../components/LoadingState';
import ErrorMessage from '../components/ErrorMessage';
import PageWrapper from '../components/PageWrapper';
import { CheckCircle2 } from 'lucide-react';

export default function AdminPanel() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [bilets, setBilets] = useState<Bilet[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeBilet, setActiveBilet] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = profile?.role === 'admin' || profile?.email === 'baratovarslon8@gmail.com';

  useEffect(() => {
    if (!isAdmin) return;
    loadBank()
      .then((bank) => {
        setBilets(bank.bilets);
        setQuestions(bank.questions);
        setActiveBilet(bank.bilets[0]?.number ?? null);
      })
      .catch((err) => setError(err.message || 'Yuklab bo\'lmadi'))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  const visibleQuestions = useMemo(
    () => (activeBilet == null ? [] : questions.filter((q) => q.biletNumber === activeBilet)),
    [activeBilet, questions]
  );

  if (!isAdmin) {
    return (
      <PageWrapper className="flex items-center justify-center min-h-screen">
        <ErrorMessage
          message="Ruxsat berilmagan. Ushbu sahifa faqat administratorlar uchun."
          onRetry={() => navigate('/dashboard')}
          title="Ruxsat taqiqlangan"
        />
      </PageWrapper>
    );
  }

  if (loading) return <LoadingState fullScreen message="Savollar yuklanmoqda..." />;
  if (error) {
    return (
      <PageWrapper className="flex items-center justify-center min-h-screen">
        <ErrorMessage message={error} onRetry={() => navigate('/dashboard')} title="Xatolik" />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper className="bg-slate-50 pb-20">
      <header className="bg-white border-b px-4 py-4 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="font-display font-bold text-primary">
            Admin Panel <span className="text-slate-400 font-normal">— {questions.length} savol / {bilets.length} bilet</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>Yopish</Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
        <aside className="md:max-h-[calc(100vh-8rem)] md:overflow-y-auto">
          <div className="grid grid-cols-5 md:grid-cols-3 gap-2">
            {bilets.map((b) => (
              <button
                key={b.number}
                onClick={() => setActiveBilet(b.number)}
                className={`aspect-square rounded-xl text-sm font-black border-2 transition-all ${
                  activeBilet === b.number
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-white text-slate-600 border-slate-100 hover:border-slate-300'
                }`}
                title={b.title || undefined}
              >
                {b.number}
              </button>
            ))}
          </div>
        </aside>

        <section className="space-y-4">
          {visibleQuestions.length === 0 ? (
            <div className="text-slate-400 text-sm">Bu bilet uchun savol topilmadi.</div>
          ) : (
            visibleQuestions.map((q, i) => (
              <Card key={q.id} className="border-none shadow-sm rounded-2xl bg-white">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-bold text-slate-500 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center text-xs">{i + 1}</span>
                    <span>ID {q.id}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="font-bold text-slate-900 text-base leading-snug">{q.text}</p>
                  {q.imageUrl && (
                    <div className="w-full max-w-sm aspect-[16/9] bg-slate-50 rounded-xl overflow-hidden">
                      <img src={q.imageUrl} alt="" className="w-full h-full object-contain p-2" referrerPolicy="no-referrer" />
                    </div>
                  )}
                  <ul className="space-y-2">
                    {q.options.map((opt, idx) => {
                      const isCorrect = idx === q.correctOptionIndex;
                      return (
                        <li
                          key={idx}
                          className={`flex items-start gap-3 p-3 rounded-xl border ${
                            isCorrect ? 'bg-success/5 border-success/20 text-success' : 'bg-slate-50 border-slate-100 text-slate-700'
                          }`}
                        >
                          <span className="w-6 h-6 rounded-md bg-white flex items-center justify-center text-xs font-black flex-shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="text-sm font-medium leading-snug">{opt}</span>
                          {isCorrect && <CheckCircle2 className="w-4 h-4 ml-auto mt-0.5" />}
                        </li>
                      );
                    })}
                  </ul>
                  {q.explanation && (
                    <p className="text-xs text-slate-500 italic leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {q.explanation}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </section>
      </main>
    </PageWrapper>
  );
}
