import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { CheckCircle2, XCircle, Brain, RotateCcw, ChevronRight, AlertCircle } from 'lucide-react';
import { Question, TestResult } from '../types';
import PageWrapper from '../components/PageWrapper';

export default function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { result, questions, answers } = location.state as { 
    result: TestResult; 
    questions: Question[]; 
    answers: Record<number, number> 
  };

  if (!result) {
    return (
      <PageWrapper className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Natijalar topilmadi</h2>
          <Button onClick={() => navigate('/dashboard')} variant="link" className="text-primary font-bold">
            Bosh sahifaga qaytish
          </Button>
        </div>
      </PageWrapper>
    );
  }

  const passed = result.score >= 16;
  const percentage = Math.round((result.score / result.totalQuestions) * 100);

  // Group errors by topic
  const topicErrors: Record<string, number> = {};
  questions.forEach((q, i) => {
    if (answers[i] !== q.correctOptionIndex) {
      topicErrors[q.topic] = (topicErrors[q.topic] || 0) + 1;
    }
  });

  return (
    <PageWrapper className="bg-slate-50 pb-20 selection:bg-primary/20">
      <header className="bg-white border-b border-slate-100 px-4 h-20 sticky top-0 z-30 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-black text-xl">H</div>
          <h1 className="text-xl font-display font-bold">Imtihon natijasi</h1>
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
        {/* Main Result Card */}
        <Card className={`border-none shadow-2xl rounded-[3rem] overflow-hidden ${passed ? 'bg-white' : 'bg-white'}`}>
          <CardContent className="p-10 md:p-16 text-center">
            <div className="relative w-48 h-48 md:w-64 md:h-64 mx-auto mb-10 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="50%" cy="50%" r="45%"
                  className="stroke-slate-100 fill-none"
                  strokeWidth="12"
                />
                <circle
                  cx="50%" cy="50%" r="45%"
                  className={`${passed ? 'stroke-success' : 'stroke-error'} fill-none transition-all duration-1000 ease-out`}
                  strokeWidth="12"
                  strokeDasharray={`${2 * Math.PI * 45}`}
                  strokeDashoffset={`${2 * Math.PI * 45 * (1 - result.score / result.totalQuestions)}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className={`w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center mb-2 ${passed ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
                  {passed ? <CheckCircle2 className="w-12 h-12 md:w-16 md:h-16" /> : <XCircle className="w-12 h-12 md:w-16 md:h-16" />}
                </div>
                <span className="text-4xl md:text-6xl font-black text-slate-900">{result.score}</span>
                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">ball</span>
              </div>
            </div>

            <h2 className="text-3xl md:text-5xl font-display font-extrabold mb-4 text-slate-900 leading-tight">
              {passed ? "Tabriklaymiz!" : "Afsuski, o'ta olmadingiz"}
            </h2>
            <p className="text-xl text-slate-500 mb-12 max-w-md mx-auto leading-relaxed">
              {passed 
                ? "Siz imtihondan muvaffaqiyatli o'tdingiz. Bilimingizni mustahkamlashda davom eting!" 
                : "O'tish uchun kamida 16 ball kerak. Xatolaringizni ko'rib chiqing va yana urinib ko'ring."}
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Button 
                size="lg" 
                className="btn-large min-w-[240px] shadow-xl shadow-primary/20" 
                onClick={() => navigate('/practice')}
              >
                <Brain className="w-6 h-6 mr-2" /> Zaif mavzularni o'rganish
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="btn-large min-w-[240px] bg-slate-50 border-slate-200" 
                onClick={() => navigate('/exam')}
              >
                <RotateCcw className="w-6 h-6 mr-2" /> Qayta topshirish
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Topic Analysis */}
        <section className="space-y-6">
          <h3 className="text-2xl font-bold flex items-center gap-3 px-2">
            <AlertCircle className="w-7 h-7 text-primary" />
            Mavzular bo'yicha tahlil
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {Object.entries(topicErrors).length > 0 ? (
              Object.entries(topicErrors).map(([topic, count], i) => (
                <div key={i} className="card-soft p-6 flex items-center justify-between group">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-error/10 text-error rounded-2xl flex items-center justify-center font-black">
                      {count}
                    </div>
                    <div>
                      <div className="font-bold text-lg text-slate-800">{topic}</div>
                      <div className="text-sm text-slate-500">mavzusida xatoliklar bor</div>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    className="text-primary font-bold hover:bg-primary/5 rounded-xl"
                    onClick={() => navigate('/practice', { state: { topic } })}
                  >
                    Mashq qilish <ChevronRight className="w-5 h-5 ml-1" />
                  </Button>
                </div>
              ))
            ) : (
              <div className="card-soft p-10 text-center">
                <div className="w-16 h-16 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <p className="text-slate-500 font-bold">Barcha mavzular bo'yicha natijalar ajoyib!</p>
              </div>
            )}
          </div>
        </section>

        {/* Review Questions */}
        <section className="space-y-6">
          <h3 className="text-2xl font-bold flex items-center gap-3 px-2">
            <RotateCcw className="w-7 h-7 text-slate-400" />
            Xatolarni ko'rib chiqish
          </h3>
          <div className="space-y-6">
            {questions.map((q, i) => {
              const isCorrect = answers[i] === q.correctOptionIndex;
              if (isCorrect) return null;

              return (
                <Card key={i} className="border-none shadow-sm rounded-[2rem] overflow-hidden bg-white">
                  <CardContent className="p-8 md:p-10 space-y-8">
                    <div className="flex justify-between items-start gap-6">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-400 flex-shrink-0">
                          {i + 1}
                        </div>
                        <h4 className="text-xl font-bold text-slate-800 leading-tight">{q.text}</h4>
                      </div>
                      <Badge className="bg-slate-100 text-slate-500 border-none px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest">
                        {q.topic}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-6 rounded-3xl bg-error/5 border-2 border-error/10 text-error flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest opacity-60">
                          <XCircle className="w-4 h-4" /> Sizning javobingiz
                        </div>
                        <div className="font-bold text-lg leading-snug">
                          {q.options[answers[i]] || 'Belgilanmagan'}
                        </div>
                      </div>
                      <div className="p-6 rounded-3xl bg-success/5 border-2 border-success/10 text-success flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest opacity-60">
                          <CheckCircle2 className="w-4 h-4" /> To'g'ri javob
                        </div>
                        <div className="font-bold text-lg leading-snug">
                          {q.options[q.correctOptionIndex]}
                        </div>
                      </div>
                    </div>

                    <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 relative overflow-hidden">
                      <div className="relative z-10">
                        <div className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">Tushuntirish</div>
                        <p className="text-slate-600 font-medium text-lg leading-relaxed italic">
                          "{q.explanation}"
                        </p>
                      </div>
                      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </main>
    </PageWrapper>
  );
}
