import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  PlusCircle, 
  Search, 
  User, 
  Settings, 
  FileText, 
  Bookmark, 
  Eye, 
  Bell, 
  ChevronRight,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  BookOpen
} from 'lucide-react';

export const DoctorDashboard: React.FC = () => {
  const { 
    currentUser, 
    setActiveTab, 
    openCaseDetail, 
    cases, 
    bookmarks, 
    notifications, 
    openDoctorProfile 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'published' | 'bookmarks' | 'notifications'>('published');

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-mesh-pattern py-16 px-4 text-center flex items-center justify-center">
        <div className="glass-panel p-8 rounded-3xl border border-[#E5DFC9] max-w-md mx-auto space-y-4 shadow-xl">
          <ShieldAlert className="w-12 h-12 text-[#D97706] mx-auto" />
          <h3 className="font-serif text-xl font-bold text-[#1C1917]">Doctor Authentication Required</h3>
          <p className="text-xs text-[#57534E]">Please login or register as a verified Ayurvedic doctor to access your clinical dashboard.</p>
          <button
            onClick={() => setActiveTab('login')}
            className="w-full py-3 rounded-xl bg-[#064E3B] text-white text-xs font-bold hover:bg-[#047857] shadow-md transition"
          >
            Proceed to Doctor Login
          </button>
        </div>
      </div>
    );
  }

  const myCases = cases.filter(c => c.doctorId === currentUser.id);
  const bookmarkedCases = cases.filter(c => bookmarks.includes(c.id));

  return (
    <div className="min-h-screen bg-mesh-pattern py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Verification Alert Banner if Pending */}
        {currentUser.status === 'pending' && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
          >
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-amber-950">Verification Under Review</h4>
                <p className="text-xs text-amber-900 mt-0.5 leading-relaxed">
                  Your medical qualification documents ({currentUser.qualification}, Reg: {currentUser.registrationNumber}) are being reviewed by our clinical board. You can browse all public cases in the repository.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('search')}
              className="px-4 py-2 rounded-xl bg-amber-200 text-amber-950 text-xs font-bold hover:bg-amber-300 transition whitespace-nowrap shadow-xs"
            >
              Browse Repository
            </button>
          </motion.div>
        )}

        {/* Welcome Card & Profile Summary */}
        <div className="bg-[#0A1118] text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
          {/* Glowing Aura */}
          <div className="absolute -right-12 -bottom-12 w-80 h-80 bg-emerald-900/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-12 -top-12 w-80 h-80 bg-amber-900/15 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="flex items-start sm:items-center gap-5">
              <div className="relative">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.fullName}
                  className="w-18 h-18 sm:w-22 sm:h-22 rounded-2xl object-cover border-2 border-[#F59E0B] shadow-lg"
                />
                <span className="absolute -bottom-1 -right-1 p-1 bg-emerald-600 rounded-full text-white border-2 border-[#0A1118]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">{currentUser.fullName}</h1>
                  {currentUser.status === 'verified' ? (
                    <span className="px-3 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/60 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-xs">
                      <ShieldCheck className="w-3 h-3 text-[#F59E0B]" /> Verified Practitioner
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold uppercase tracking-wider">
                      Pending Verification
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-[#F59E0B]">{currentUser.qualification} • {currentUser.specialization || 'Ayurvedic Medicine'}</p>
                <p className="text-xs text-slate-400 font-normal">{currentUser.hospitalClinic} | {currentUser.medicalCouncil} ({currentUser.registrationNumber})</p>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('upload')}
                className="px-5 py-3 rounded-xl bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] transition shadow-md flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Upload Clinical Case</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('search')}
                className="px-4 py-3 rounded-xl bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700 border border-slate-700 transition flex items-center gap-1.5"
              >
                <Search className="w-4 h-4 text-[#F59E0B]" />
                <span>Search Repository</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openDoctorProfile(currentUser.id)}
                className="px-4 py-3 rounded-xl bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700 border border-slate-700 transition flex items-center gap-1.5"
              >
                <User className="w-4 h-4" />
                <span>Public Profile</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveTab('settings')}
                className="p-3 rounded-xl bg-slate-800 text-slate-400 hover:text-white border border-slate-700 transition"
                title="Settings"
              >
                <Settings className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="mt-8 pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800/80">
              <div className="text-2xl font-serif font-bold text-white">{currentUser.casesUploadedCount}</div>
              <div className="text-[11px] text-slate-400 font-medium">Published Cases</div>
            </div>
            <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800/80">
              <div className="text-2xl font-serif font-bold text-[#F59E0B]">{bookmarks.length}</div>
              <div className="text-[11px] text-slate-400 font-medium">Saved Bookmarks</div>
            </div>
            <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800/80">
              <div className="text-2xl font-serif font-bold text-emerald-400">{currentUser.followersCount}</div>
              <div className="text-[11px] text-slate-400 font-medium">Peer Followers</div>
            </div>
            <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800/80">
              <div className="text-2xl font-serif font-bold text-indigo-400">{currentUser.viewsCount}</div>
              <div className="text-[11px] text-slate-400 font-medium">Total Case Views</div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="glass-panel p-4 rounded-2xl border border-[#E5DFC9] shadow-sm flex items-center gap-3">
          <Search className="w-5 h-5 text-[#064E3B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setActiveTab('search');
            }}
            placeholder="Search cases by disease name (Sandhigata Vata), classical formulation, or modern diagnosis..."
            className="w-full text-xs outline-none bg-transparent text-[#1C1917] font-medium"
          />
          <button
            onClick={() => setActiveTab('search')}
            className="px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-bold hover:bg-[#047857] transition whitespace-nowrap shadow-xs"
          >
            Search Repository
          </button>
        </div>

        {/* Dashboard Tabs & Content */}
        <div className="space-y-6">
          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-[#E5DFC9] pb-2">
            <button
              onClick={() => setActiveSubTab('published')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeSubTab === 'published' 
                  ? 'bg-[#064E3B] text-white shadow-xs' 
                  : 'text-[#57534E] hover:bg-white/80'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Published Cases ({myCases.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('bookmarks')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeSubTab === 'bookmarks' 
                  ? 'bg-[#064E3B] text-white shadow-xs' 
                  : 'text-[#57534E] hover:bg-white/80'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Bookmarked References ({bookmarkedCases.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('notifications')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeSubTab === 'notifications' 
                  ? 'bg-[#064E3B] text-white shadow-xs' 
                  : 'text-[#57534E] hover:bg-white/80'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Notifications ({notifications.length})</span>
            </button>
          </div>

          {/* SubTab Views */}
          <AnimatePresence mode="wait">
            {activeSubTab === 'published' && (
              <motion.div
                key="published"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {myCases.length === 0 ? (
                  <div className="glass-panel p-10 text-center rounded-3xl border border-[#E5DFC9] space-y-3">
                    <FileText className="w-10 h-10 text-slate-400 mx-auto" />
                    <h4 className="text-sm font-bold text-[#1C1917]">No Clinical Cases Documented Yet</h4>
                    <p className="text-xs text-[#78716C] max-w-md mx-auto leading-relaxed">
                      Share your first successful Ayurvedic treatment case using our standardized 10-step clinical documentation framework.
                    </p>
                    {currentUser.status === 'verified' && (
                      <button
                        onClick={() => setActiveTab('upload')}
                        className="mt-2 px-6 py-2.5 bg-[#064E3B] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#047857] transition"
                      >
                        Upload First Clinical Case
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {myCases.map(c => (
                      <div 
                        key={c.id} 
                        onClick={() => openCaseDetail(c.id)}
                        className="glass-panel p-5 rounded-2xl border border-[#E5DFC9] luxury-card cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[10px] font-bold text-[#064E3B] uppercase tracking-wider bg-[#064E3B]/10 px-2.5 py-1 rounded-full">
                              {c.disease.category}
                            </span>
                            <span className="text-[10px] text-emerald-800 bg-emerald-100 font-semibold px-2.5 py-1 rounded-full border border-emerald-300">
                              {c.outcome.outcomeCategory}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-[#1C1917] line-clamp-1">{c.title}</h4>
                          <p className="text-xs text-[#57534E] mt-1 font-normal">Prakriti: {c.assessment.prakriti} | Dosha: {c.assessment.dosha}</p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#E5DFC9] flex items-center justify-between text-xs text-[#78716C]">
                          <span>Published {c.createdAt}</span>
                          <span className="font-semibold text-[#D97706] flex items-center gap-1">
                            View Details <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeSubTab === 'bookmarks' && (
              <motion.div
                key="bookmarks"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {bookmarkedCases.map(c => (
                  <div
                    key={c.id}
                    onClick={() => openCaseDetail(c.id)}
                    className="glass-panel p-5 rounded-2xl border border-[#E5DFC9] luxury-card cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-[#D97706] uppercase tracking-wider">Bookmarked Reference</span>
                      <h4 className="text-sm font-bold text-[#1C1917] line-clamp-1 mt-1">{c.title}</h4>
                      <p className="text-xs text-[#57534E] mt-1">Dr. {c.doctorName} • {c.disease.ayurvedicName}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E5DFC9] flex items-center justify-between text-xs text-[#064E3B] font-semibold">
                      <span>{c.disease.modernName}</span>
                      <span className="flex items-center gap-1">Read Case <ChevronRight className="w-3.5 h-3.5" /></span>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeSubTab === 'notifications' && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                {notifications.map(n => (
                  <div key={n.id} className="glass-panel p-4 rounded-2xl border border-[#E5DFC9] text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold text-[#1C1917]">
                      <span className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                        {n.title}
                      </span>
                      <span className="text-[10px] text-[#78716C] font-normal">{n.date}</span>
                    </div>
                    <p className="text-[#57534E] text-xs leading-relaxed pl-5 font-normal">{n.message}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};

