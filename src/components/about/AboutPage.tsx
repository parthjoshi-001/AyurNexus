import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, BookOpen, Lock, ChevronDown, CheckCircle2 } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { setActiveTab } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How does AyurNexus verify Ayurvedic practitioners?',
      a: 'Every practitioner on AyurNexus undergoes rigorous credential verification against state medical council registries (NCISM/CCIM), institutional degree validation (BAMS, MD/MS Ayurveda), and active clinical practice verification before being granted clinical publishing rights.',
    },
    {
      q: 'What makes the clinical case format structured and standardized?',
      a: 'Cases adhere to classical Ayurvedic diagnostic parameters (Nidana, Samprapti, Ashtavidha Pariksha, Dashavidha Pariksha) combined with modern ICD-11 cross-references, dosage tracking, and objective patient outcome markers.',
    },
    {
      q: 'Is patient health data privacy protected?',
      a: 'Yes. All clinical submissions pass through automated de-identification protocols removing all Personal Health Information (PHI) to maintain complete compliance with global medical privacy standards.',
    },
    {
      q: 'Can institutions and research bodies participate?',
      a: 'Yes. AyurNexus offers institutional gateways for Ayurvedic medical colleges, research centers, and hospital chains to digitize case studies and conduct retrospective observational research.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#333333] py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-16">
        
        {/* 1. Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-4 max-w-3xl mx-auto pt-4 pb-2"
        >
          <span className="block text-xs font-bold uppercase tracking-widest text-[#666666] bg-transparent">
            ABOUT AYURNEXUS
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#333333] bg-transparent leading-tight">
            Structured Clinical Knowledge Network for Ayurveda
          </h1>
          <p className="text-base sm:text-lg text-[#666666] font-normal leading-relaxed max-w-2xl mx-auto bg-transparent">
            AyurNexus is built to organize, standardize, and accelerate clinical evidence in Ayurvedic medicine through a verified peer-to-peer network of qualified doctors.
          </p>
        </motion.div>

        {/* 2. Three Pillars (Feature Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-8 rounded-[12px] border border-[#EAEAEA] space-y-4 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="w-11 h-11 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] flex items-center justify-center text-[#333333]">
              <ShieldCheck className="w-5 h-5 text-[#333333]" />
            </div>
            <h3 className="text-lg font-bold text-[#333333] bg-transparent">
              Verified Practitioners
            </h3>
            <p className="text-xs sm:text-sm text-[#666666] leading-relaxed bg-transparent">
              Strict medical council verification ensures that only licensed BAMS/MD Ayurvedic doctors publish and contribute clinical observations.
            </p>
          </div>

          <div className="bg-white p-8 rounded-[12px] border border-[#EAEAEA] space-y-4 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="w-11 h-11 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] flex items-center justify-center text-[#333333]">
              <BookOpen className="w-5 h-5 text-[#333333]" />
            </div>
            <h3 className="text-lg font-bold text-[#333333] bg-transparent">
              Classical & Modern Framework
            </h3>
            <p className="text-xs sm:text-sm text-[#666666] leading-relaxed bg-transparent">
              Harmonizing classical Ayurvedic diagnostics (Dosha, Dhatu, Agni, Ama) with modern diagnostic imaging, lab values, and progress metrics.
            </p>
          </div>

          <div className="bg-white p-8 rounded-[12px] border border-[#EAEAEA] space-y-4 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="w-11 h-11 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] flex items-center justify-center text-[#333333]">
              <Lock className="w-5 h-5 text-[#333333]" />
            </div>
            <h3 className="text-lg font-bold text-[#333333] bg-transparent">
              Privacy & Data Ethics
            </h3>
            <p className="text-xs sm:text-sm text-[#666666] leading-relaxed bg-transparent">
              Complete patient de-identification ensures ethical research sharing and privacy compliance across all published case histories.
            </p>
          </div>
        </div>

        {/* 3. The AyurNexus Clinical Standard Section */}
        <div className="bg-[#F3F4F6] rounded-2xl border border-[#EAEAEA] p-8 sm:p-10 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#333333] bg-transparent">
              The AyurNexus Clinical Standard
            </h2>
            <p className="text-sm sm:text-base text-[#666666] bg-transparent">
              Transforming scattered anecdotal clinical experiences into structured, searchable evidence for global healthcare practitioners.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#EAEAEA]">
            <div className="flex gap-3.5 items-start">
              <CheckCircle2 className="w-5 h-5 text-[#333333] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[#333333] text-sm bg-transparent">Comprehensive Diagnostics</h4>
                <p className="text-xs text-[#666666] mt-1 bg-transparent leading-relaxed">
                  Prakriti assessment, Vikriti tracking, Nadi Pariksha, Agni type, and Dhatu involvement.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5 items-start">
              <CheckCircle2 className="w-5 h-5 text-[#333333] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[#333333] text-sm bg-transparent">Precise Formulations</h4>
                <p className="text-xs text-[#666666] mt-1 bg-transparent leading-relaxed">
                  Standardized dosage, Anupana (vehicle), Ausha Kaka (timing), and treatment duration details.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5 items-start">
              <CheckCircle2 className="w-5 h-5 text-[#333333] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[#333333] text-sm bg-transparent">Panchakarma Protocol Tracking</h4>
                <p className="text-xs text-[#666666] mt-1 bg-transparent leading-relaxed">
                  Poorva Karma, Pradhana Karma, and Paschat Karma (Samsarjana Krama) procedure documentation.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5 items-start">
              <CheckCircle2 className="w-5 h-5 text-[#333333] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[#333333] text-sm bg-transparent">Objective Follow-up Logs</h4>
                <p className="text-xs text-[#666666] mt-1 bg-transparent leading-relaxed">
                  Symptom resolution percentages, visual lab comparison graphs, and long-term relapse tracking.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4. FAQ Section (Accordions) */}
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#333333] bg-transparent">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-[#666666] bg-transparent">
              Learn more about how AyurNexus maintains clinical rigor and doctor privacy.
            </p>
          </div>

          <div className="space-y-3 max-w-3xl mx-auto">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl border border-[#EAEAEA] shadow-[0_2px_4px_rgba(0,0,0,0.02)] overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F8F9FA] transition"
                >
                  <span className="font-semibold text-[#333333] text-sm sm:text-base bg-transparent">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#666666] shrink-0 transition-transform duration-200 ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openFaq === idx && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-t border-[#EAEAEA]"
                    >
                      <div className="px-5 py-4 text-xs sm:text-sm text-[#666666] leading-relaxed bg-transparent">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Call to Action (Bottom) */}
        <div className="text-center pt-10 border-t border-[#EAEAEA] space-y-5">
          <h3 className="text-xl font-bold text-[#333333] bg-transparent">
            Are you a verified Ayurvedic practitioner?
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setActiveTab('login')}
              className="px-6 py-3 rounded-xl bg-[#333333] text-white text-xs sm:text-sm font-semibold hover:bg-[#1A1A1A] transition cursor-pointer shadow-xs"
            >
              Doctor Portal Login
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className="px-6 py-3 rounded-xl bg-white text-[#333333] border border-[#333333] hover:bg-[#F8F9FA] text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              Explore Clinical Cases
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

