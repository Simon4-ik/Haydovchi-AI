import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '../../components/ui/button';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ 
  title = "Xatolik yuz berdi", 
  message, 
  onRetry 
}: ErrorMessageProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-error/5 border border-error/10 rounded-[2rem] text-center max-w-md mx-auto my-8">
      <div className="w-16 h-16 bg-error/10 text-error rounded-2xl flex items-center justify-center mb-6">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-500 mb-8 leading-relaxed">
        {message}
      </p>
      {onRetry && (
        <Button 
          onClick={onRetry} 
          className="bg-error hover:bg-error/90 text-white font-bold h-12 px-8 rounded-xl flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Qayta urinish
        </Button>
      )}
    </div>
  );
}
