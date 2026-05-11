import React from 'react';
import { Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface LoadingStateProps {
  message?: string;
  fullScreen?: boolean;
}

export default function LoadingState({ message = "Yuklanmoqda...", fullScreen = false }: LoadingStateProps) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4 animate-in fade-in duration-500">
      <div className="relative">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <motion.div 
          className="absolute inset-0 border-2 border-primary/20 rounded-full"
          animate={{ scale: [1, 1.2, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      </div>
      <p className="text-slate-500 font-bold tracking-wide uppercase text-xs">
        {message}
      </p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-[9999] flex items-center justify-center">
        {content}
      </div>
    );
  }

  return (
    <div className="w-full h-64 flex items-center justify-center">
      {content}
    </div>
  );
}
