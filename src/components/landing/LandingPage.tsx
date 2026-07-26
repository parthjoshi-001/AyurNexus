import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Search, 
  FileText, 
  CheckCircle2, 
  ArrowRight, 
  Users, 
  Sparkles,
  ChevronDown,
  Stethoscope,
  ChevronRight,
  TrendingUp,
  Award,
  BookOpen
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { setActiveTab, openCaseDetail, cases, doctors } = useApp();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const popularDiseases = [
    { name: 'Gridhrasi (Sciatica)', category: 'Vatavyadhi', count: '1 Case' },
    { name: 'Sandhigata Vata', category: 'Vatavyadhi', count: 'Demonstration' },
    { name: 'Amavata', category: 'Rheumatoid Arthritis', count: 'Demonstration' },
    { name: 'Grahani Roga', category: 'Digestive Disorders', count: 'Demonstration' },
  ];

  const faqs = [
    {
      q: "Who is eligible to upload treatment cases on AyurNexus?",
      a: "Only verified Ayurvedic doctors possessing a valid BAMS, MD, MS, or PhD degree and registered with an official state or national Medical Council can upload cases. Every registration undergoes manual document verification by platform admins before uploading privileges are unlocked."
    },
    {
      q: "Does AyurNexus use AI to recommend or generate Ayurvedic treatments?",
      a: "Strictly NO. AyurNexus enforces zero AI alteration, recommendation, or synthesis of treatments. Every single case study is 100% human-documented from real clinical practice by verified doctors. AI is never used to invent or modify medical data."
    },
    {
      q: "How are patient privacy and de-identification handled?",
      a: "All cases must adhere to strict clinical privacy protocols. Patient names, exact addresses, and personal identification numbers are strictly stripped. Only age, gender, occupation, region, and clinical parameters are documented along with mandatory signed consent."
    },
    {
      q: "What is the 10-Step Clinical Standardization framework?",
      a: "To ensure research-grade documentation, AyurNexus structures every case study across 10 structured clinical phases: Disease Identification, Patient Parameters, Ashtavidha & Dashavidha Pariksha, History & Lab Diagnostics, Differential Diagnosis, Multi-Phase Treatment Timeline, Follow-up Logs, Objective Outcome Metrics (Pain/ROM), Private Notes, and Verified Attachments."
    },
    {
      q: "Can non-doctors access clinical treatment details on AyurNexus?",
      a: "Guests can view public case overviews and research summaries. However, full dosage parameters, formulation compositions, and private clinical discussions are reserved for verified practitioners to ensure safe medical reference."
    }
  ];

  // Motion Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
    }
  };

  return (
    <div className="min-h-screen bg-mesh-pattern text-[#1C1917] selection:bg-[#D97706]/20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-24 md:pb-32 border-b border-[#E5DFC9]">
        {/* Subtle background ambient aura */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-gradient-to-tr from-emerald-500/10 via-amber-500/10 to-transparent rounded-full blur-3xl pointer-events-none animate-ambient-glow" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center max-w-4xl mx-auto space-y-6"
          >
            {/* Verified Badge */}
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel-gold text-[#064E3B] text-xs font-semibold tracking-wide shadow-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>100% Verified Ayurvedic Doctor Network</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping ml-1" />
            </motion.div>

            {/* Main Title */}
            <motion.h1 variants={itemVariants} className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#064E3B] leading-[1.1]">
              Ayur<span className="text-[#D97706]">Nexus</span>
            </motion.h1>

            {/* Tagline */}
            <motion.p variants={itemVariants} className="font-serif text-2xl sm:text-3xl text-[#1C1917] font-medium tracking-tight">
              Connecting Clinical Wisdom in Ayurveda
            </motion.p>

            <motion.p variants={itemVariants} className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-2xl mx-auto font-normal">
              The world's first dedicated clinical knowledge repository where verified Ayurvedic doctors upload, search, and learn from real, successful treatment cases.
            </motion.p>

            {/* Strict Integrity Callout */}
            <motion.div variants={itemVariants} className="py-3 px-5 glass-panel rounded-2xl inline-block text-xs text-[#78716C] shadow-xs border border-[#E5DFC9]">
              <span className="font-bold text-[#D97706] uppercase tracking-wider text-[10px] block mb-0.5">Strict Clinical Mandate</span>
              Zero AI Treatment Generation. Zero Synthetic Cases. Only Real Peer-Verified Doctor Experiences.
            </motion.div>

            {/* Call to Action Buttons */}
            <motion.div variants={itemVariants} className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('register')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#064E3B] text-white font-semibold hover:bg-[#047857] shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
              >
                <span>Register as Doctor</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-[#F59E0B]" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('login')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white text-[#1C1917] font-medium border border-[#E5DFC9] hover:bg-[#F3EFE6] shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Doctor Login</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('search')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#D97706]/15 text-[#B45309] font-bold border border-[#D97706]/30 hover:bg-[#D97706]/25 shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4 text-[#D97706]" />
                <span>Search Cases</span>
              </motion.button>
            </motion.div>

            {/* Stats Bar */}
            <motion.div variants={itemVariants} className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 text-left max-w-4xl mx-auto">
              <div className="glass-panel p-5 rounded-2xl border border-[#E5DFC9] luxury-card">
                <div className="text-3xl font-bold font-serif text-[#064E3B]">{doctors.length}</div>
                <div className="text-xs font-medium text-[#78716C] mt-1">Verified BAMS/MD Doctor</div>
              </div>
              <div className="glass-panel p-5 rounded-2xl border border-[#E5DFC9] luxury-card">
                <div className="text-3xl font-bold font-serif text-[#D97706]">{cases.length}</div>
                <div className="text-xs font-medium text-[#78716C] mt-1">Documented Clinical Case</div>
              </div>
              <div className="glass-panel p-5 rounded-2xl border border-[#E5DFC9] luxury-card">
                <div className="text-3xl font-bold font-serif text-[#064E3B]">100%</div>
                <div className="text-xs font-medium text-[#78716C] mt-1">Manual Credential Verification</div>
              </div>
              <div className="glass-panel p-5 rounded-2xl border border-[#E5DFC9] luxury-card">
                <div className="text-3xl font-bold font-serif text-[#1C1917]">10-Step</div>
                <div className="text-xs font-medium text-[#78716C] mt-1">Research Case Standard</div>
              </div>
            </motion.div>

          </motion.div>
        </div>
      </section>

      {/* Popular Disease Shortcuts */}
      <section className="py-8 bg-[#F3EFE6]/50 border-b border-[#E5DFC9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
            <span className="text-xs font-bold uppercase tracking-wider text-[#064E3B] shrink-0 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-[#D97706]" /> Popular Clinical Topics:
            </span>
            {popularDiseases.map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab('search')}
                className="shrink-0 px-3.5 py-1.5 rounded-full bg-white/80 border border-[#E5DFC9] text-xs font-medium text-[#1C1917] hover:border-[#D97706] hover:bg-white transition flex items-center gap-2 shadow-xs group"
              >
                <span className="font-semibold text-[#064E3B] group-hover:text-[#D97706]">{item.name}</span>
                <span className="text-[10px] text-[#78716C]">({item.count})</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Clinical Cases Preview */}
      <section className="py-20 border-b border-[#E5DFC9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#D97706] mb-1 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#064E3B]" /> Verified Clinical Wisdom
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917]">Recent Verified Case Studies</h2>
              <p className="text-sm text-[#78716C] mt-1">Explore real successful treatments documented by verified Ayurvedic practitioners.</p>
            </div>
            <button
              onClick={() => setActiveTab('search')}
              className="text-sm font-semibold text-[#064E3B] hover:text-[#047857] flex items-center gap-1 transition"
            >
              <span>Explore Repository Directory</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {cases.slice(0, 3).map((c, idx) => (
              <motion.div 
                key={c.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                onClick={() => openCaseDetail(c.id)}
                className="glass-panel rounded-2xl border border-[#E5DFC9] p-6 luxury-card cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-[#064E3B]/10 text-[#064E3B] text-[11px] font-bold">
                      {c.disease.category}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold flex items-center gap-1 border border-emerald-300">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      {c.outcome.outcomeCategory}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-[#1C1917] group-hover:text-[#064E3B] transition line-clamp-2 leading-snug">
                    {c.title}
                  </h3>

                  <div className="mt-4 text-xs text-[#57534E] space-y-1.5 bg-[#FAF8F5] p-3 rounded-xl border border-[#E5DFC9]/50">
                    <p><span className="font-semibold text-[#1C1917]">Modern Equivalent:</span> {c.disease.modernName}</p>
                    <p><span className="font-semibold text-[#1C1917]">Prakriti:</span> {c.assessment.prakriti} | <span className="font-semibold text-[#1C1917]">Dosha:</span> {c.assessment.dosha}</p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E5DFC9] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img 
                      src={c.doctorAvatar} 
                      alt={c.doctorName}
                      className="w-8 h-8 rounded-full object-cover border border-[#D97706]/60 shadow-xs" 
                    />
                    <div>
                      <div className="text-xs font-bold text-[#1C1917] flex items-center gap-1">
                        {c.doctorName}
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      </div>
                      <div className="text-[10px] text-[#78716C]">{c.doctorQualification}</div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#D97706] group-hover:translate-x-1 transition-transform">
                    View Case →
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="py-20 bg-[#F3EFE6]/60 border-b border-[#E5DFC9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D97706]">Engineered for Clinical Precision</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917]">Platform Core Standards</h2>
            <p className="text-sm text-[#78716C]">
              Built to uphold the highest medical standards of classical Ayurvedic practice and modern observational research.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-panel p-8 rounded-2xl border border-[#E5DFC9] luxury-card space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#064E3B] text-white flex items-center justify-center shadow-md">
                <ShieldCheck className="w-6 h-6 text-[#F59E0B]" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#064E3B]">Strict Doctor Verification</h3>
              <p className="text-xs text-[#57534E] leading-relaxed">
                Zero open publishing. Admin team manually validates BAMS / MD / MS degrees and state medical council licenses before any doctor can submit clinical treatment cases.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl border border-[#E5DFC9] luxury-card space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0F172A] text-[#F59E0B] flex items-center justify-center shadow-md">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#064E3B]">10-Step Case Standardization</h3>
              <p className="text-xs text-[#57534E] leading-relaxed">
                Document patients comprehensively with Ashtavidha Pariksha, Dashavidha Pariksha, Panchakarma schedules, daily medicine dosages, follow-up logs, and before/after objective metrics.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl border border-[#E5DFC9] luxury-card space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#064E3B] text-white flex items-center justify-center shadow-md">
                <Search className="w-6 h-6 text-[#F59E0B]" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#064E3B]">Multi-Dimensional Search</h3>
              <p className="text-xs text-[#57534E] leading-relaxed">
                Filter treatment cases instantly by Ayurvedic Disease name, Modern Disease name, Medicine used, Prakriti, Dosha, Agni, Patient Age, and Outcome category.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why AyurNexus Comparison */}
      <section className="py-20 border-b border-[#E5DFC9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D97706]">Clinical Trust Comparison</span>
            <h2 className="font-serif text-3xl font-bold text-[#1C1917]">Why AyurNexus vs Open Forums</h2>
          </div>

          <div className="glass-panel rounded-2xl border border-[#E5DFC9] overflow-hidden shadow-lg">
            <div className="grid grid-cols-3 bg-[#0F172A] text-white p-4.5 text-xs font-bold uppercase tracking-wider">
              <div>Clinical Dimension</div>
              <div className="text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> AyurNexus Platform
              </div>
              <div className="text-red-400">Unverified Social / Forums</div>
            </div>

            <div className="divide-y divide-[#E5DFC9] text-xs">
              <div className="grid grid-cols-3 p-4 items-center hover:bg-white/50 transition">
                <div className="font-bold text-[#1C1917]">Author Identity</div>
                <div className="text-[#047857] font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 100% Verified Medical License
                </div>
                <div className="text-red-600 font-medium">Anonymous / Unverified Users</div>
              </div>

              <div className="grid grid-cols-3 p-4 items-center hover:bg-white/50 transition">
                <div className="font-bold text-[#1C1917]">AI Content Generation</div>
                <div className="text-[#047857] font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Zero AI Modification (Human Only)
                </div>
                <div className="text-red-600 font-medium">Unfiltered Hallucinated Text</div>
              </div>

              <div className="grid grid-cols-3 p-4 items-center hover:bg-white/50 transition">
                <div className="font-bold text-[#1C1917]">Case Data Completeness</div>
                <div className="text-[#047857] font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 10-Step Standardized Report
                </div>
                <div className="text-red-600 font-medium">Fragmented anecdotal posts</div>
              </div>

              <div className="grid grid-cols-3 p-4 items-center hover:bg-white/50 transition">
                <div className="font-bold text-[#1C1917]">Ayurvedic Assessment</div>
                <div className="text-[#047857] font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Prakriti, Agni, Samprapti logged
                </div>
                <div className="text-red-600 font-medium">Missing diagnostic parameters</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="py-20 bg-[#F3EFE6]/40 border-b border-[#E5DFC9]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D97706]">Frequently Asked Questions</span>
            <h2 className="font-serif text-3xl font-bold text-[#1C1917]">Everything You Need to Know</h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div 
                key={idx}
                className="glass-panel rounded-2xl border border-[#E5DFC9] overflow-hidden transition"
              >
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 focus:outline-none"
                >
                  <span className="font-serif font-bold text-base text-[#064E3B]">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-[#D97706] transition-transform duration-300 ${openFaqIndex === idx ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {openFaqIndex === idx && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-5 pb-5 text-xs text-[#57534E] leading-relaxed border-t border-[#E5DFC9]"
                    >
                      <p className="mt-3 font-normal">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-20 bg-[#0A1118] text-[#FAF8F5] relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-6 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-[#064E3B] text-[#F59E0B] flex items-center justify-center mx-auto shadow-xl border border-emerald-600/30">
            <Stethoscope className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Are You a Registered Ayurvedic Practitioner?
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Join registered BAMS, MD, and PhD practitioners documenting clinical outcomes and advancing evidence-based Ayurvedic practice together.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveTab('register')}
              className="px-8 py-3.5 rounded-xl bg-[#D97706] text-white font-bold hover:bg-[#B45309] shadow-lg transition"
            >
              Apply for Doctor Verification
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveTab('search')}
              className="px-8 py-3.5 rounded-xl bg-slate-800 text-white font-medium hover:bg-slate-700 border border-slate-700 transition"
            >
              Browse Case Repository
            </motion.button>
          </div>
        </div>
      </section>
    </div>
  );
};

