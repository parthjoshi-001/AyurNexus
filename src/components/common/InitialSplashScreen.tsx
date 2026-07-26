import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface InitialSplashScreenProps {
  onComplete: () => void;
}

export const InitialSplashScreen: React.FC<InitialSplashScreenProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<number>(0);

  useEffect(() => {
    // Stage 0: Init
    // Stage 1: Logo & Ring appear
    // Stage 2: Subtitle & text glow
    // Stage 3: Fade out
    const t1 = setTimeout(() => setStage(1), 300);
    const t2 = setTimeout(() => setStage(2), 900);
    const t3 = setTimeout(() => setStage(3), 2200);
    const t4 = setTimeout(() => onComplete(), 2600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {stage < 3 && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center select-none overflow-hidden bg-[#FAF8F5] text-[#1C1917]"
        >
          {/* Ambient Glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-tr from-emerald-600/10 via-amber-500/10 to-teal-500/10 rounded-full blur-3xl animate-pulse" />

          <div className="relative z-10 flex flex-col items-center text-center px-6">
            {/* Animated Logo Container with Circular Ring */}
            <div className="relative w-28 h-28 mb-8 flex items-center justify-center">
              {/* Rotating Ring 1 */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8, rotate: 0 }}
                animate={{ opacity: stage >= 1 ? 0.9 : 0, scale: stage >= 1 ? 1 : 0.8, rotate: 360 }}
                transition={{
                  opacity: { duration: 0.6 },
                  scale: { duration: 0.6 },
                  rotate: { duration: 12, repeat: Infinity, ease: 'linear' }
                }}
                className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-600/40"
              />

              {/* Counter Rotating Ring 2 */}
              <motion.div
                initial={{ opacity: 0, scale: 0.6, rotate: 360 }}
                animate={{ opacity: stage >= 1 ? 0.7 : 0, scale: stage >= 1 ? 1.15 : 0.6, rotate: 0 }}
                transition={{
                  opacity: { duration: 0.8 },
                  scale: { duration: 0.8 },
                  rotate: { duration: 16, repeat: Infinity, ease: 'linear' }
                }}
                className="absolute inset-0 rounded-full border border-amber-500/30 dark:border-amber-400/40"
              />

              {/* Glowing Center Shield Logo */}
              <motion.div
                initial={{ opacity: 0, scale: 0.5, y: 10 }}
                animate={{ opacity: stage >= 1 ? 1 : 0, scale: stage >= 1 ? 1 : 0.5, y: stage >= 1 ? 0 : 10 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-20 h-20 bg-gradient-to-br from-[#064E3B] to-[#047857] dark:from-emerald-700 dark:to-teal-900 rounded-2xl shadow-2xl p-4 flex items-center justify-center border border-amber-400/30"
              >
                {/* Ayurvedic Lotus / Leaf SVG */}
                <svg viewBox="0 0 64 64" className="w-12 h-12 text-amber-300 fill-current drop-shadow-md">
                  <path d="M32 6 C32 6, 20 22, 20 36 C20 45, 25 52, 32 54 C39 52, 44 45, 44 36 C44 22, 32 6, 32 6 Z" opacity="0.9" />
                  <path d="M32 20 C32 20, 10 30, 10 42 C10 49, 16 54, 24 54 C30 54, 32 46, 32 46 C32 46, 34 54, 40 54 C48 54, 54 49, 54 42 C54 30, 32 20, 32 20 Z" opacity="0.6" />
                </svg>
              </motion.div>
            </div>

            {/* Brand Title */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: stage >= 1 ? 1 : 0, y: stage >= 1 ? 0 : 12 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-1.5"
            >
              <h1 className="font-serif text-3xl sm:text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#064E3B] via-emerald-800 to-amber-700 dark:from-emerald-400 dark:via-teal-200 dark:to-amber-300">
                AyurNexus
              </h1>
              <div className="flex items-center justify-center gap-2">
                <span className="h-[1px] w-6 bg-amber-500/40" />
                <span className="text-[10px] font-mono tracking-widest text-amber-700 dark:text-amber-400 uppercase font-bold">
                  Clinical Board
                </span>
                <span className="h-[1px] w-6 bg-amber-500/40" />
              </div>
            </motion.div>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: stage >= 2 ? 1 : 0, y: stage >= 2 ? 0 : 10 }}
              transition={{ duration: 0.6 }}
              className="mt-4 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 max-w-sm flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Connecting Clinical Wisdom in Ayurveda</span>
            </motion.p>

            {/* Minimal Progress Line */}
            <div className="w-48 h-1 bg-slate-200 dark:bg-slate-800 rounded-full mt-8 overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: stage >= 2 ? '0%' : '-50%' }}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
                className="w-full h-full bg-gradient-to-r from-emerald-600 to-amber-500 rounded-full"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
