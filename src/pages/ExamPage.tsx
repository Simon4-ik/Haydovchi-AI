import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Progress } from '../../components/ui/progress';
import { Timer, ChevronRight, ChevronLeft, Flag, AlertCircle } from 'lucide-react';
import { collection, getDocs, query, limit, addDoc, doc, setDoc, getDoc, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Question, TestResult, UserProgress, ExamConfig } from '../types';
import LoadingState from '../components/LoadingState';
import PageWrapper from '../components/PageWrapper';

export default function ExamPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const config = (location.state as { config?: ExamConfig })?.config || { mode: 'standard', questionCount: 20 };
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(config.questionCount * 60); // 1 minute per question
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      let q;
      if (config.mode === 'topic' && config.topic) {
        q = query(collection(db, 'questions'), where('topic', '==', config.topic), limit(config.questionCount));
      } else {
        q = query(collection(db, 'questions'), limit(config.questionCount));
      }
      
      const querySnapshot = await getDocs(q);
      const fetchedQuestions = querySnapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as object) } as Question));
      
      // If no questions in DB, add some sample ones for demo
      if (fetchedQuestions.length === 0) {
        const samples: Question[] = [
          {
            id: '1',
            text: 'Chorraha qanday tartibda o\'tiladi?',
            options: ['O\'ngga burilayotgan avtomobil birinchi', 'To\'g\'riga ketayotgan avtomobil birinchi', 'Chapga burilayotgan avtomobil birinchi', 'Hamma bir vaqtda'],
            correctOptionIndex: 1,
            topic: 'Priority Rules',
            explanation: 'To\'g\'riga harakatlanayotgan avtomobil ustunlikka ega.'
          },
          {
            id: '2',
            text: 'Ushbu belgi nimani anglatadi?',
            options: ['To\'xtash taqiqlanadi', 'To\'xtab turish taqiqlanadi', 'Asosiy yo\'l', 'Yo\'l bering'],
            correctOptionIndex: 0,
            topic: 'Road Signs',
            explanation: 'Bu belgi to\'xtash taqiqlanganligini bildiradi.'
          }
        ];
        setQuestions(samples);
      } else {
        setQuestions(fetchedQuestions);
      }
      setLoading(false);
    };

    fetchQuestions();
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleAnswer = (optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [currentIndex]: optionIndex }));
  };

  const handleSubmit = async () => {
    if (!user) return;

    const score = questions.reduce((acc, q, i) => {
      return acc + (answers[i] === q.correctOptionIndex ? 1 : 0);
    }, 0);

    const topicResults: Record<string, { correct: number; total: number }> = {};
    questions.forEach((q, i) => {
      if (!topicResults[q.topic]) {
        topicResults[q.topic] = { correct: 0, total: 0 };
      }
      topicResults[q.topic].total++;
      if (answers[i] === q.correctOptionIndex) {
        topicResults[q.topic].correct++;
      }
    });

    const topicBreakdown: Record<string, number> = {};
    Object.entries(topicResults).forEach(([topic, stats]) => {
      topicBreakdown[topic] = Math.round((stats.correct / stats.total) * 100);
    });

    const result: TestResult = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      score,
      totalQuestions: questions.length,
      topicBreakdown: topicBreakdown as any
    };

    // Save history
    await addDoc(collection(db, 'users', user.uid, 'history'), result);

    // Update progress
    const progressRef = doc(db, 'users', user.uid, 'progress', 'current');
    const progressSnap = await getDoc(progressRef);
    let currentProgress: UserProgress;

    if (progressSnap.exists()) {
      currentProgress = progressSnap.data() as UserProgress;
      currentProgress.readinessScore = Math.min(100, Math.round((currentProgress.readinessScore + (score / questions.length) * 100) / 2));
      
      // Update weak topics: topics where average score is < 70%
      const allWeakTopics = new Set(currentProgress.weakTopics);
      Object.entries(topicBreakdown).forEach(([topic, score]) => {
        if (score < 70) {
          allWeakTopics.add(topic as any);
        } else {
          allWeakTopics.delete(topic as any);
        }
      });
      currentProgress.weakTopics = Array.from(allWeakTopics);
    } else {
      currentProgress = {
        uid: user.uid,
        readinessScore: Math.round((score / questions.length) * 100),
        weakTopics: Object.entries(topicBreakdown)
          .filter(([_, score]) => score < 70)
          .map(([topic, _]) => topic as any),
        testHistory: [],
        dailyGoalReached: true
      };
    }
    
    await setDoc(progressRef, currentProgress);

    navigate('/results', { state: { result, questions, answers } });
  };

  if (loading) return <LoadingState fullScreen message="Savollar tayyorlanmoqda..." />;

  const currentQuestion = questions[currentIndex];
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <PageWrapper className="bg-slate-50 flex flex-col selection:bg-primary/20">
      {/* Header */}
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
            <div className="text-xs font-black uppercase tracking-widest text-slate-400">
              {config.mode === 'marathon' ? 'Maraton' : config.mode === 'bilet' ? `Bilet #${config.biletId}` : config.mode === 'topic' ? config.topic : 'Imtihon'}
            </div>
            <div className="text-lg font-bold text-slate-900">
              {currentIndex + 1} <span className="text-slate-300">/</span> {questions.length}
            </div>
          </div>
        </div>
        <div className={`flex items-center gap-3 font-display font-black text-xl px-6 py-2 rounded-2xl ${timeLeft < 60 ? 'bg-error/10 text-error animate-pulse' : 'bg-slate-100 text-slate-700'}`}>
          <Timer className="w-6 h-6" />
          {formatTime(timeLeft)}
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 md:py-12 flex flex-col gap-8">
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-bold text-slate-400 uppercase tracking-widest">
            <span>Progress</span>
            <span>{Math.round(((currentIndex + 1) / questions.length) * 100)}%</span>
          </div>
          <Progress value={((currentIndex + 1) / questions.length) * 100} className="h-3 bg-white" />
        </div>

        <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white">
          <CardContent className="p-0">
            {currentQuestion.imageUrl && (
              <div className="w-full aspect-[16/9] bg-slate-100 border-b border-slate-50">
                <img 
                  src={currentQuestion.imageUrl} 
                  alt="Question" 
                  className="w-full h-full object-contain p-4" 
                  referrerPolicy="no-referrer" 
                />
              </div>
            )}
            <div className="p-8 md:p-12">
              <h2 className="text-2xl md:text-3xl font-display font-bold mb-12 leading-tight text-slate-800">
                {currentQuestion.text}
              </h2>

              <div className="grid grid-cols-1 gap-4">
                {currentQuestion.options.map((option, i) => (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i)}
                    className={`w-full text-left p-6 md:p-8 rounded-3xl border-4 transition-all flex items-center gap-6 group relative ${
                      answers[currentIndex] === i 
                        ? 'border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10' 
                        : 'border-slate-100 hover:border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center flex-shrink-0 font-black text-lg transition-colors ${
                      answers[currentIndex] === i 
                        ? 'border-primary bg-primary text-white' 
                        : 'border-slate-200 text-slate-400 group-hover:border-slate-300'
                    }`}>
                      {String.fromCharCode(65 + i)}
                    </div>
                    <span className="text-lg md:text-xl font-bold leading-relaxed">{option}</span>
                    
                    {answers[currentIndex] === i && (
                      <div className="absolute right-6 w-3 h-3 bg-primary rounded-full shadow-[0_0_15px_rgba(37,99,235,0.5)]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation Controls */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-4">
          <div className="flex gap-4 w-full md:w-auto">
            <Button 
              variant="outline" 
              size="lg" 
              className="btn-large flex-1 md:flex-none bg-white border-slate-200 text-slate-600"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(prev => prev - 1)}
            >
              <ChevronLeft className="w-6 h-6 mr-2" /> Oldingi
            </Button>
            
            <Button 
              variant="outline" 
              size="lg" 
              className="btn-large flex-1 md:flex-none bg-white border-slate-200 text-slate-600"
              onClick={() => {/* Toggle flag logic could go here */}}
            >
              <Flag className="w-6 h-6" />
            </Button>
          </div>

          {currentIndex === questions.length - 1 ? (
            <Button 
              size="lg" 
              className="btn-large w-full md:w-auto min-w-[200px] bg-success hover:bg-success/90 shadow-xl shadow-success/20" 
              onClick={handleSubmit}
            >
              Imtihonni tugatish
            </Button>
          ) : (
            <Button 
              size="lg" 
              className="btn-large w-full md:w-auto min-w-[200px] shadow-xl shadow-primary/20" 
              onClick={() => setCurrentIndex(prev => prev + 1)}
            >
              Keyingi <ChevronRight className="w-6 h-6 ml-2" />
            </Button>
          )}
        </div>

        {/* Question Grid */}
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
          <div className="flex justify-center gap-3 flex-wrap">
            {questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`w-12 h-12 rounded-2xl text-sm font-black transition-all flex items-center justify-center ${
                  currentIndex === i 
                    ? 'bg-primary text-white scale-110 shadow-xl shadow-primary/30 ring-4 ring-primary/10' 
                    : answers[i] !== undefined 
                      ? 'bg-blue-50 text-primary border-2 border-primary/20' 
                      : 'bg-slate-50 text-slate-400 border-2 border-transparent hover:border-slate-200'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </main>
    </PageWrapper>
  );
}
