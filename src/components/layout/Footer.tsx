import React from 'react';
import { ShieldCheck, Lock, ArrowUp, Sparkles, BookOpen } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AyurNexusLogo } from '../common/AyurNexusLogo';
import { motion } from 'motion/react';

export const Footer: React.FC = () => {
  const { setActiveTab } = useApp();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0A1118] text-[#FAF8F5] border-t border-slate-800/80 pt-16 pb-12 relative overflow-hidden">
      {/* Subtle Background Glow */}
      <div className="absolute -top-24 right-1/4 w-96 h-96 bg-emerald-950/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-amber-950/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <AyurNexusLogo size="lg" showText={true} showTagline={true} className="text-white" />
            
            <p className="text-xs text-slate-400 leading-relaxed font-normal">
              The world's first peer-reviewed clinical wisdom repository exclusively for verified Ayurvedic medical practitioners.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-800/60 text-xs text-emerald-300 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Verified Doctor Repository</span>
            </div>
          </div>

          {/* Core Philosophy */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm font-semibold text-[#F59E0B] tracking-wider uppercase text-[11px]">Strict Medical Integrity</h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span> No AI-generated or synthetic treatments
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span> Manually documented by BAMS/MD/PhD doctors
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span> 10-Step standardized clinical case format
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span> Strict patient de-identification & consent
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm font-semibold text-[#F59E0B] tracking-wider uppercase text-[11px]">Platform Navigation</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <button onClick={() => setActiveTab('search')} className="hover:text-amber-400 transition flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-500" /> Search Clinical Cases
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('register')} className="hover:text-amber-400 transition flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-500" /> Doctor Verification Process
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('community')} className="hover:text-amber-400 transition flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Peer Research Network
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('landing')} className="hover:text-amber-400 transition">Clinical FAQ & Guidelines</button>
              </li>
            </ul>
          </div>

          {/* Medical Notice */}
          <div className="space-y-3 bg-slate-900/90 p-5 rounded-2xl border border-slate-800/80 shadow-xl">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B]">
              <Lock className="w-3.5 h-3.5 text-amber-500" /> Clinical Disclaimer
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed font-normal">
              AyurNexus is a professional clinical knowledge repository intended solely for educational reference and peer exchange among registered healthcare professionals.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} AyurNexus Clinical Intelligence. Unifying Authentic Ayurvedic Wisdom.</p>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <span className="hover:text-slate-300 cursor-pointer transition">Privacy Policy</span>
              <span>•</span>
              <span className="hover:text-slate-300 cursor-pointer transition">Code of Ethics</span>
              <span>•</span>
              <span className="hover:text-slate-300 cursor-pointer transition">Terms of Service</span>
            </div>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={scrollToTop}
              className="p-2 rounded-full bg-slate-800 text-amber-400 hover:bg-slate-700 transition border border-slate-700 shadow-md"
              title="Back to Top"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>
    </footer>
  );
};

