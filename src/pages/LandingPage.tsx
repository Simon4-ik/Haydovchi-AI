import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { CheckCircle2, ShieldCheck, Zap, Users, Star, ChevronRight, Loader2, Brain, Monitor, BookOpen, Award, Globe, Smartphone, Clock, MessageSquare, HelpCircle, ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import PageWrapper from '../components/PageWrapper';

export default function LandingPage() {
  const { login, user, isAuthenticating } = useAuth();
  const navigate = useNavigate();

  const handleStart = async () => {
    if (user) {
      navigate('/dashboard');
    } else {
      const success = await login();
      if (success) {
        navigate('/dashboard');
      }
    }
  };

  return (
    <PageWrapper className="flex flex-col selection:bg-primary/20 bg-white">
      {/* Navigation */}
      <nav className="h-20 border-b border-slate-100 px-6 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/20">H</div>
          <span className="text-xl font-display font-bold text-slate-900 tracking-tight">Haydovchi AI</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-500">
          <a href="#features" className="hover:text-primary transition-colors">Imkoniyatlar</a>
          <a href="#how-it-works" className="hover:text-primary transition-colors">Qanday ishlaydi?</a>
          <a href="#pricing" className="hover:text-primary transition-colors">Narxlar</a>
        </div>
        <Button 
          variant="outline" 
          className="rounded-xl font-bold border-slate-200 hover:bg-slate-50"
          onClick={handleStart}
        >
          Kirish
        </Button>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-4 overflow-hidden">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-left"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-600 mb-8 border border-blue-100">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-xs font-black uppercase tracking-widest">Rasmiy imtihon platformasi</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-extrabold text-slate-900 mb-8 leading-[1.05] tracking-tight">
              Haydovchilik guvohnomasini <span className="text-primary">ishonch bilan</span> oling
            </h1>
            <p className="text-lg md:text-xl text-slate-500 mb-10 max-w-xl leading-relaxed">
              O'zbekistonning eng zamonaviy imtihon simulyatori. 2026-yilgi yangi savollar, AI tahlili va real imtihon muhiti.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                className="h-16 px-10 rounded-2xl text-lg font-bold shadow-2xl shadow-primary/30 bg-primary hover:bg-primary/90" 
                onClick={handleStart}
                disabled={isAuthenticating}
              >
                {isAuthenticating ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  "Hozir boshlash"
                )}
              </Button>
              <Button 
                variant="ghost"
                className="h-16 px-10 rounded-2xl text-lg font-bold text-slate-600 hover:bg-slate-50"
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Batafsil ma'lumot
              </Button>
            </div>
            
            <div className="mt-12 flex items-center gap-6">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 overflow-hidden">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`} alt="user" />
                  </div>
                ))}
              </div>
              <div className="text-sm font-medium text-slate-500">
                <span className="text-slate-900 font-bold">10,000+</span> o'quvchilar bizga ishonishadi
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative z-10 bg-white rounded-[2.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] border border-slate-100 p-4">
              <div className="bg-slate-50 rounded-[2rem] overflow-hidden aspect-[4/3] relative border border-slate-100">
                {/* Mock Exam UI - More Realistic */}
                <div className="absolute inset-0 flex flex-col">
                  <div className="h-12 bg-white border-b border-slate-100 px-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-primary rounded-lg flex items-center justify-center text-[10px] text-white font-black">H</div>
                      <div className="h-2 w-16 bg-slate-100 rounded-full" />
                    </div>
                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-lg">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <div className="h-2 w-8 bg-slate-200 rounded-full" />
                    </div>
                  </div>
                  <div className="flex-1 p-6 space-y-6">
                    <div className="space-y-2">
                      <div className="h-2 w-1/4 bg-slate-200 rounded-full" />
                      <div className="h-4 w-full bg-slate-100 rounded-full" />
                      <div className="h-4 w-2/3 bg-slate-100 rounded-full" />
                    </div>
                    <div className="aspect-video bg-white rounded-xl border border-slate-100 flex items-center justify-center">
                      <Monitor className="w-12 h-12 text-slate-100" />
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      <div className="h-10 w-full border-2 border-primary/20 bg-primary/5 rounded-xl flex items-center px-4 gap-3">
                        <div className="w-4 h-4 rounded-md bg-primary text-[8px] flex items-center justify-center text-white font-bold">A</div>
                        <div className="h-2 w-1/2 bg-primary/20 rounded-full" />
                      </div>
                      <div className="h-10 w-full border-2 border-slate-100 rounded-xl flex items-center px-4 gap-3">
                        <div className="w-4 h-4 rounded-md bg-slate-100 text-[8px] flex items-center justify-center text-slate-400 font-bold">B</div>
                        <div className="h-2 w-1/3 bg-slate-100 rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Floating badges */}
            <div className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-50 z-20 animate-bounce-slow">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-success/10 rounded-xl flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-success" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Natija</div>
                  <div className="text-lg font-bold text-slate-900">95% To'g'ri</div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-10 -left-10 bg-white p-6 rounded-3xl shadow-2xl border border-slate-50 z-20">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white">
                  <Brain className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">AI Tahlil</div>
                  <div className="text-xs text-slate-400">Shaxsiy o'quv rejasi</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 bg-slate-50 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6">Nima uchun bizni tanlashadi?</h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">Imtihonga tayyorgarlik ko'rishning eng samarali va zamonaviy usuli</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: BookOpen, title: "Yangi savollar bazasi", desc: "2026-yilgi barcha rasmiy savollar va biletlar to'plami.", color: "text-blue-500", bg: "bg-blue-50" },
              { icon: Smartphone, title: "Mobil ilova qulayligi", desc: "Istalgan vaqtda, istalgan joyda telefoningiz orqali tayyorlaning.", color: "text-purple-500", bg: "bg-purple-50" },
              { icon: Clock, title: "Real vaqt rejimi", desc: "Haqiqiy imtihon muhitini his qiling va vaqtni boshqarishni o'rganing.", color: "text-orange-500", bg: "bg-orange-50" },
              { icon: HelpCircle, title: "Batafsil tushuntirishlar", desc: "Har bir xato javob uchun AI tomonidan batafsil tushuntirish.", color: "text-green-500", bg: "bg-green-50" },
              { icon: Globe, title: "Ko'p tilli interfeys", desc: "O'zbek va rus tillarida o'rganish imkoniyati.", color: "text-cyan-500", bg: "bg-cyan-50" },
              { icon: Brain, title: "AI Shaxsiy o'qituvchi", desc: "Xatolaringiz ustida ishlovchi aqlli tizim.", color: "text-indigo-500", bg: "bg-indigo-50" }
            ].map((feature, i) => (
              <div key={i} className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                <div className={`w-16 h-16 ${feature.bg} ${feature.color} rounded-2xl flex items-center justify-center mb-8`}>
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-primary text-white overflow-hidden relative">
        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            <div>
              <div className="text-5xl font-black mb-2">10k+</div>
              <div className="text-primary-foreground/70 font-bold uppercase tracking-widest text-xs">O'quvchilar</div>
            </div>
            <div>
              <div className="text-5xl font-black mb-2">800+</div>
              <div className="text-primary-foreground/70 font-bold uppercase tracking-widest text-xs">Savollar</div>
            </div>
            <div>
              <div className="text-5xl font-black mb-2">98%</div>
              <div className="text-primary-foreground/70 font-bold uppercase tracking-widest text-xs">Ijobiy natija</div>
            </div>
            <div>
              <div className="text-5xl font-black mb-2">70+</div>
              <div className="text-primary-foreground/70 font-bold uppercase tracking-widest text-xs">Biletlar</div>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6">Hamyonbop narxlar</h2>
            <p className="text-slate-500 text-lg">Kelajagingiz uchun kichik sarmoya</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { title: "Boshlang'ich", price: "49,000", period: "2 hafta", features: ["Barcha 70 ta bilet", "AI tahlili", "Mobil versiya"], popular: false },
              { title: "Standart", price: "79,000", period: "1 oy", features: ["Barcha 70 ta bilet", "AI tahlili", "Mobil versiya", "Shaxsiy yordamchi"], popular: true },
              { title: "Premium", price: "199,000", period: "1 yil", features: ["Barcha 70 ta bilet", "AI tahlili", "Mobil versiya", "Umrbod yangilanishlar"], popular: false }
            ].map((plan, i) => (
              <div key={i} className={`relative bg-white p-10 rounded-[3rem] border-2 transition-all duration-300 flex flex-col ${plan.popular ? 'border-primary shadow-2xl scale-105 z-10' : 'border-slate-100 hover:border-slate-200'}`}>
                {plan.popular && (
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-black uppercase tracking-[0.2em] py-2 px-6 rounded-full">
                    Eng ommabop
                  </div>
                )}
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.title}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-slate-900">{plan.price}</span>
                    <span className="text-slate-400 font-bold text-sm">so'm</span>
                  </div>
                  <div className="text-slate-400 text-sm font-bold mt-1 uppercase tracking-widest">{plan.period}</div>
                </div>
                <ul className="space-y-4 mb-10 flex-1">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-3 text-slate-600 text-sm font-medium">
                      <CheckCircle2 className="w-5 h-5 text-success" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button 
                  className={`h-14 rounded-2xl text-lg font-bold ${plan.popular ? 'bg-primary shadow-xl shadow-primary/20' : 'bg-slate-100 text-slate-900 hover:bg-slate-200'}`}
                  onClick={handleStart}
                >
                  Tanlash
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-32 px-4 bg-white overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
            <div className="max-w-2xl">
              <Badge className="mb-4 bg-primary/10 text-primary border-none">Muvaffaqiyat hikoyalari</Badge>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900">O'quvchilarimiz nima deyishadi?</h2>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-1 text-yellow-400">
                {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="w-5 h-5 fill-current" />)}
              </div>
              <span className="font-bold text-slate-900">4.9/5 ball</span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Azizbek T.", role: "Talaba", text: "AI tahlili juda foydali bo'ldi. Qaysi mavzularda qiynalayotganimni darrov aniqlab berdi.", avatar: "1" },
              { name: "Madina S.", role: "O'qituvchi", text: "Savollar haqiqiy imtihon bilan bir xil. Hech qanday qo'rquvsiz topshirdim.", avatar: "2" },
              { name: "Jasur R.", role: "Tadbirkor", text: "Vaqtim kam edi, lekin mobil ilova orqali yo'lda ham tayyorlanib bordim. Rahmat!", avatar: "3" }
            ].map((testimonial, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="bg-slate-50 p-8 rounded-[2.5rem] relative"
              >
                <MessageSquare className="absolute top-8 right-8 w-8 h-8 text-slate-200" />
                <p className="text-slate-600 mb-8 leading-relaxed italic">"{testimonial.text}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-200">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${testimonial.avatar}`} alt={testimonial.name} />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">{testimonial.name}</div>
                    <div className="text-xs text-slate-400 font-bold uppercase tracking-widest">{testimonial.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-32 px-4 bg-slate-50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-display font-bold text-slate-900 mb-6">Ko'p beriladigan savollar</h2>
            <p className="text-slate-500">Sizda savol bormi? Bizda javob bor.</p>
          </div>

          <div className="space-y-4">
            {[
              { q: "Savollar bazasi qanchalik tez-tez yangilanadi?", a: "Bizning bazamiz har oy rasmiy o'zgarishlar asosida yangilanadi. Hozirda 2026-yilgi barcha savollar mavjud." },
              { q: "AI tahlili qanday ishlaydi?", a: "Tizim sizning har bir javobingizni tahlil qiladi va qaysi mavzularda ko'proq xato qilayotganingizni aniqlab, shaxsiy o'quv rejasini tuzadi." },
              { q: "To'lov qanday amalga oshiriladi?", a: "To'lovni Payme, Click yoki bank kartalari orqali xavfsiz amalga oshirishingiz mumkin." }
            ].map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                <button className="w-full p-6 text-left flex items-center justify-between hover:bg-slate-50 transition-colors group">
                  <span className="font-bold text-slate-900">{faq.q}</span>
                  <ChevronDown className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                </button>
                <div className="px-6 pb-6 text-slate-500 text-sm leading-relaxed">
                  {faq.a}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-4">
        <div className="max-w-5xl mx-auto bg-slate-900 rounded-[4rem] p-12 md:p-24 text-center relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-8 leading-tight">
              Tayyormisiz? <br />
              Bugun birinchi qadamni qo'ying.
            </h2>
            <p className="text-slate-400 text-lg mb-12 max-w-xl mx-auto">
              Minglab haydovchilar biz bilan muvaffaqiyatga erishdi. Siz ham ulardan biri bo'ling.
            </p>
            <Button 
              className="h-20 px-12 rounded-[2rem] text-2xl font-black bg-primary hover:bg-primary/90 shadow-2xl shadow-primary/40"
              onClick={handleStart}
            >
              Bepul boshlash
            </Button>
          </div>
          {/* Decorative gradients */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2" />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-slate-100 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-12 mb-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-black text-xl">H</div>
              <span className="text-2xl font-display font-bold text-slate-900 tracking-tight">Haydovchi AI</span>
            </div>
            <div className="flex gap-10 text-sm font-bold text-slate-500">
              <a href="#" className="hover:text-primary transition-colors">Biz haqimizda</a>
              <a href="#" className="hover:text-primary transition-colors">Yordam</a>
              <a href="#" className="hover:text-primary transition-colors">Maxfiylik</a>
              <a href="#" className="hover:text-primary transition-colors">Bog'lanish</a>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-12 border-t border-slate-50 text-slate-400 text-sm font-medium">
            <p>© 2026 Haydovchi AI. Barcha huquqlar himoyalangan.</p>
            <div className="flex items-center gap-6">
              <span>O'zbekiston, Toshkent</span>
              <div className="flex gap-4">
                {/* Social icons placeholder */}
                <div className="w-8 h-8 rounded-full bg-slate-50" />
                <div className="w-8 h-8 rounded-full bg-slate-50" />
                <div className="w-8 h-8 rounded-full bg-slate-50" />
              </div>
            </div>
          </div>
        </div>
      </footer>
    </PageWrapper>
  );
}

