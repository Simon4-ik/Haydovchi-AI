import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Topic, Question } from '../types';
import LoadingState from '../components/LoadingState';
import PageWrapper from '../components/PageWrapper';
import ErrorMessage from '../components/ErrorMessage';

export default function AdminPanel() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    text: '',
    imageUrl: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    correctIndex: '0',
    topic: 'Road Signs' as Topic,
    explanation: ''
  });

  if (profile?.role !== 'admin' && profile?.email !== 'baratovarslon8@gmail.com') {
    return (
      <PageWrapper className="flex items-center justify-center min-h-screen">
        <ErrorMessage message="Ruxsat berilmagan. Ushbu sahifa faqat administratorlar uchun." onRetry={() => navigate('/dashboard')} title="Ruxsat taqiqlangan" />
      </PageWrapper>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const question: Omit<Question, 'id'> = {
        text: formData.text,
        imageUrl: formData.imageUrl || undefined,
        options: [formData.option1, formData.option2, formData.option3, formData.option4].filter(Boolean),
        correctOptionIndex: parseInt(formData.correctIndex),
        topic: formData.topic,
        explanation: formData.explanation
      };

      await addDoc(collection(db, 'questions'), question);
      setSuccess(true);
      setFormData({
        text: '',
        imageUrl: '',
        option1: '',
        option2: '',
        option3: '',
        option4: '',
        correctIndex: '0',
        topic: 'Road Signs',
        explanation: ''
      });
    } catch (error) {
      console.error("Error adding question:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper className="bg-slate-50 pb-20">
      <header className="bg-white border-b px-4 py-4 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto flex justify-between items-center">
          <div className="font-display font-bold text-primary">Admin Panel</div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>Yopish</Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-8">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle>Yangi savol qo'shish</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="text">Savol matni</Label>
                <Input 
                  id="text" 
                  value={formData.text} 
                  onChange={e => setFormData({...formData, text: e.target.value})} 
                  required 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageUrl">Rasm URL (ixtiyoriy)</Label>
                <Input 
                  id="imageUrl" 
                  value={formData.imageUrl} 
                  onChange={e => setFormData({...formData, imageUrl: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Variant A</Label>
                  <Input value={formData.option1} onChange={e => setFormData({...formData, option1: e.target.value})} required />
                </div>
                <div className="space-y-2">
                  <Label>Variant B</Label>
                  <Input value={formData.option2} onChange={e => setFormData({...formData, option2: e.target.value})} required />
                </div>
                <div className="space-y-2">
                  <Label>Variant C</Label>
                  <Input value={formData.option3} onChange={e => setFormData({...formData, option3: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Variant D</Label>
                  <Input value={formData.option4} onChange={e => setFormData({...formData, option4: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="correctIndex">To'g'ri javob indeksi (0-3)</Label>
                  <Input 
                    id="correctIndex" 
                    type="number" 
                    min="0" 
                    max="3" 
                    value={formData.correctIndex} 
                    onChange={e => setFormData({...formData, correctIndex: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="topic">Mavzu</Label>
                  <select 
                    id="topic"
                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={formData.topic}
                    onChange={e => setFormData({...formData, topic: e.target.value as Topic})}
                  >
                    <option value="Road Signs">Road Signs</option>
                    <option value="Priority Rules">Priority Rules</option>
                    <option value="Penalties">Penalties</option>
                    <option value="Vehicle Equipment">Vehicle Equipment</option>
                    <option value="First Aid">First Aid</option>
                    <option value="General Rules">General Rules</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="explanation">Tushuntirish</Label>
                <Input 
                  id="explanation" 
                  value={formData.explanation} 
                  onChange={e => setFormData({...formData, explanation: e.target.value})} 
                  required 
                />
              </div>

              {success && <div className="text-success text-sm font-medium">Savol muvaffaqiyatli qo'shildi!</div>}

              <Button type="submit" className="w-full h-12 rounded-xl" disabled={loading}>
                {loading ? 'Saqlanmoqda...' : 'Saqlash'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </PageWrapper>
  );
}
