import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';

interface LoadingExperienceProps {
  onComplete?: () => void;
}

const STEPS = [
  'Reading chat export structure...',
  'Counting messages & active days...',
  'Investigating "bro" and slang variations...',
  'Measuring disappearances & 20+ day silences...',
  'Detecting who starts conversations...',
  'Looking for suspiciously late-night activity...',
  'Synthesizing friendship eras & awards...',
];

export const LoadingExperience: React.FC<LoadingExperienceProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState<number>(0);

  useEffect(() => {
    if (currentStep < STEPS.length) {
      const timer = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, 350);
      return () => clearTimeout(timer);
    } else {
      const completeTimer = setTimeout(() => {
        if (onComplete) onComplete();
      }, 400);
      return () => clearTimeout(completeTimer);
    }
  }, [currentStep, onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0B10]/95 backdrop-blur-2xl flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full p-8 rounded-3xl glass-card border border-white/10 shadow-2xl text-center space-y-6"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-500/20 via-purple-500/20 to-indigo-500/20 border border-white/15 flex items-center justify-center mx-auto">
          <Sparkles className="w-8 h-8 text-accent-rose animate-spin-slow" />
        </div>

        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Analyzing Your Friendship
          </h2>
          <p className="text-xs text-white/50 mt-1">
            Running local client-side analytics pipeline...
          </p>
        </div>

        {/* Step checklist */}
        <div className="space-y-2.5 text-left pt-2">
          {STEPS.map((step, idx) => {
            const isDone = idx < currentStep;
            const isCurrent = idx === currentStep;

            return (
              <div
                key={step}
                className={`flex items-center gap-3 text-xs transition-opacity duration-300 ${
                  isDone ? 'text-white' : isCurrent ? 'text-accent-roseLight font-medium' : 'text-white/20'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : isCurrent ? (
                  <Loader2 className="w-4 h-4 text-accent-rose animate-spin shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-white/20 shrink-0" />
                )}
                <span>{step}</span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};