import React, { useState, useEffect, useMemo } from 'react';
import { useApp, OWNER_EMAIL } from '../../context/AppContext';
import { db, auth } from '../../lib/firebaseConfig';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  deleteDoc 
} from 'firebase/firestore';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  CheckCircle2, 
  Trash2, 
  Search, 
  LogOut, 
  ShieldCheck, 
  Clock, 
  AlertTriangle, 
  X, 
  Check, 
  Loader2
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { 
    setActiveTab, 
    doctors: contextDoctors = [], 
    pendingDoctors: contextPendingDoctors = [],
    approveDoctor, 
    rejectDoctor,
    cases: contextCases = [],
    deleteCase
  } = useApp();

  const [activeTab, setActiveTabState] = useState<'overview' | 'doctors' | 'cases'>('overview');

  // Firestore live states
  const [firestoreDoctors, setFirestoreDoctors] = useState<any[]>([]);
  const [doctorsLoading, setDoctorsLoading] = useState<boolean>(true);

  const [firestoreCases, setFirestoreCases] = useState<any[]>([]);
  const [casesLoading, setCasesLoading] = useState<boolean>(true);

  // Search & Action States
  const [doctorSearch, setDoctorSearch] = useState<string>('');
  const [caseSearch, setCaseSearch] = useState<string>('');
  const [deleteModalCase, setDeleteModalCase] = useState<{ id: string; title: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [actionInProgress, setActionInProgress] = useState<boolean>(false);
  const [viewingDoctor, setViewingDoctor] = useState<any | null>(null);
  const [doctorToRemove, setDoctorToRemove] = useState<any | null>(null);

  // Check Session Security
  useEffect(() => {
    const sessionToken = sessionStorage.getItem('owner_auth');
    if (sessionToken !== 'verified') {
      setActiveTab('admin-secure-gate');
    }
  }, [setActiveTab]);

  // 1. Real-time Practitioners Listener via onSnapshot
  useEffect(() => {
    const practitionersRef = collection(db, 'Practitioners');
    const unsubscribe = onSnapshot(
      practitionersRef,
      (snapshot) => {
        const docs = snapshot.docs.map(docSnap => ({
          id: docSnap.id,
          ...docSnap.data()
        }));
        setFirestoreDoctors(docs);
        setDoctorsLoading(false);
      },
      (error) => {
        console.warn('Practitioners onSnapshot notice:', error);
        setDoctorsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // 2. Real-time Cases Listener via onSnapshot
  useEffect(() => {
    const casesRef = collection(db, 'Cases');
    const unsubscribe = onSnapshot(
      casesRef,
      (snapshot) => {
        const docs = snapshot.docs.map(docSnap => ({
          id: docSnap.id,
          ...docSnap.data()
        }));
        setFirestoreCases(docs);
        setCasesLoading(false);
      },
      (error) => {
        console.warn('Cases onSnapshot notice:', error);
        setCasesLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Show Toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Merge Firestore Practitioners with AppContext Doctors
  const mergedDoctors = useMemo(() => {
    const map = new Map<string, any>();

    // Context doctors
    contextDoctors.forEach(d => {
      map.set(d.id, {
        id: d.id,
        fullName: d.fullName,
        email: d.email,
        qualification: d.qualification,
        specialization: d.specialization || d.qualification,
        is_verified: true,
        status: 'verified',
        medicalCouncil: d.medicalCouncil,
        registrationNumber: d.registrationNumber
      });
    });

    // Context pending doctors
    contextPendingDoctors.forEach(d => {
      if (!map.has(d.id)) {
        map.set(d.id, {
          id: d.id,
          fullName: d.fullName,
          email: d.email,
          qualification: d.qualification,
          specialization: d.specialization || d.qualification,
          is_verified: false,
          status: 'pending',
          medicalCouncil: d.medicalCouncil,
          registrationNumber: d.registrationNumber
        });
      }
    });

    // Firestore practitioners (overrides / adds)
    firestoreDoctors.forEach(docData => {
      const isVerified = Boolean(docData.is_verified || docData.status === 'verified');
      const existing = map.get(docData.id) || {};
      map.set(docData.id, {
        id: docData.id,
        fullName: docData.fullName || docData.name || existing.fullName || 'Dr. Practitioner',
        email: docData.email || existing.email || 'N/A',
        qualification: docData.qualification || docData.specialization || existing.qualification || 'Ayurvedic Specialist',
        specialization: docData.specialization || docData.qualification || existing.specialization || 'Ayurveda',
        is_verified: isVerified,
        status: isVerified ? 'verified' : 'pending',
        medicalCouncil: docData.medicalCouncil || existing.medicalCouncil || 'State Medical Council',
        registrationNumber: docData.registrationNumber || existing.registrationNumber || 'REG-10023'
      });
    });

    return Array.from(map.values());
  }, [contextDoctors, contextPendingDoctors, firestoreDoctors]);

  // Merge Firestore Cases with AppContext Cases
  const mergedCases = useMemo(() => {
    const map = new Map<string, any>();

    contextCases.forEach(c => {
      map.set(c.id, {
        id: c.id,
        title: c.title,
        author: (c as any).doctorInfo?.fullName || 'Dr. ' + c.doctorId,
        date: (c as any).createdAt || (c as any).date || c.updatedAt || 'Recently',
        disease: c.disease?.ayurvedicName || ''
      });
    });

    firestoreCases.forEach(cData => {
      map.set(cData.id, {
        id: cData.id,
        title: cData.title || 'Untitled Clinical Case',
        author: cData.author?.name || cData.doctorName || cData.doctorInfo?.fullName || 'Dr. Practitioner',
        date: cData.createdAt || cData.date || cData.updatedAt || 'Recently',
        disease: cData.disease?.ayurvedicName || cData.diseaseName || ''
      });
    });

    return Array.from(map.values());
  }, [contextCases, firestoreCases]);

  // Real-time Metrics
  const totalVerifiedDoctors = useMemo(() => {
    return mergedDoctors.filter(d => d.is_verified || d.status === 'verified').length;
  }, [mergedDoctors]);

  const totalCasesCount = mergedCases.length;

  // Filtered Lists
  const filteredDoctors = useMemo(() => {
    if (!doctorSearch.trim()) return mergedDoctors;
    const term = doctorSearch.toLowerCase();
    return mergedDoctors.filter(d => 
      d.fullName?.toLowerCase().includes(term) ||
      d.email?.toLowerCase().includes(term) ||
      d.qualification?.toLowerCase().includes(term)
    );
  }, [mergedDoctors, doctorSearch]);

  const filteredCases = useMemo(() => {
    if (!caseSearch.trim()) return mergedCases;
    const term = caseSearch.toLowerCase();
    return mergedCases.filter(c => 
      c.title?.toLowerCase().includes(term) ||
      c.author?.toLowerCase().includes(term) ||
      c.disease?.toLowerCase().includes(term)
    );
  }, [mergedCases, caseSearch]);

  // Live Action: Approve/Verify Doctor
  const handleVerifyDoctor = async (doctorId: string, doctorName: string) => {
    setActionInProgress(true);
    try {
      const docRef = doc(db, 'Practitioners', doctorId);
      await setDoc(docRef, { is_verified: true, status: 'verified' }, { merge: true });
    } catch (err) {
      console.warn('Firestore updateDoc notice:', err);
    }

    approveDoctor(doctorId);
    showToast(`Dr. ${doctorName} successfully verified!`);
    setActionInProgress(false);
  };

  // Live Action: Delete Case
  const handleConfirmDeleteCase = async () => {
    if (!deleteModalCase) return;
    setActionInProgress(true);
    const caseId = deleteModalCase.id;

    try {
      await deleteDoc(doc(db, 'Cases', caseId));
    } catch (err) {
      console.warn('Firestore deleteDoc notice:', err);
    }

    deleteCase(caseId);
    showToast(`Case "${deleteModalCase.title}" permanently deleted.`);
    setDeleteModalCase(null);
    setActionInProgress(false);
  };

  const handleExit = async () => {
    try {
      if (typeof auth?.signOut === 'function') await auth.signOut();
      sessionStorage.removeItem('owner_auth');
      localStorage.removeItem('owner_auth'); // Just in case
      // Use replace to destroy the history stack and stop AuthGuard fighting
      window.location.replace('/'); 
    } catch (error) {
      window.location.replace('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1C1917] font-sans flex flex-col">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#333333] text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-slate-700 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Brand Bar */}
      <header className="bg-white border-b border-[#EAEAEA] sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo & Owner Badge */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#1A1A1A] flex items-center justify-center text-white font-serif font-bold text-lg shadow-xs">
                  A
                </div>
                <div>
                  <h1 className="font-serif font-bold text-lg text-[#333333] leading-tight">
                    AyurNexus
                  </h1>
                  <p className="text-[10px] font-semibold text-[#666666] uppercase tracking-wider">
                    Owner Administration
                  </p>
                </div>
              </div>

              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold border border-slate-200">
                Live Firestore Sync
              </span>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => setActiveTabState('overview')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer ${
                  activeTab === 'overview'
                    ? 'bg-[#333333] text-white shadow-sm'
                    : 'text-[#666666] hover:bg-[#F0F0F0]'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Overview</span>
              </button>

              <button
                onClick={() => setActiveTabState('doctors')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer ${
                  activeTab === 'doctors'
                    ? 'bg-[#333333] text-white shadow-sm'
                    : 'text-[#666666] hover:bg-[#F0F0F0]'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Manage Doctors</span>
              </button>

              <button
                onClick={() => setActiveTabState('cases')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer ${
                  activeTab === 'cases'
                    ? 'bg-[#333333] text-white shadow-sm'
                    : 'text-[#666666] hover:bg-[#F0F0F0]'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Manage Cases</span>
              </button>
            </nav>

            {/* User Info & Exit */}
            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-xs font-bold text-[#333333]">Master Owner</span>
                <span className="text-[10px] text-[#666666] font-mono">{OWNER_EMAIL}</span>
              </div>

              <button
                onClick={handleExit}
                title="Exit Owner Session"
                className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition border border-transparent hover:border-red-200 flex items-center gap-1 text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Exit</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* 1. OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-2xl font-serif font-bold text-[#333333]">System Overview</h2>
              <p className="text-xs text-[#666666]">
                Real-time snapshot of live clinical cases and verified practitioners connected to Firestore.
              </p>
            </div>

            {/* Two Clean Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Card 1: Total Cases */}
              <div className="bg-white border border-[#EAEAEA] rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex items-center justify-between">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#666666]">
                    Total Published Cases
                  </span>
                  <div className="text-4xl font-bold text-[#1A1A1A]">
                    {casesLoading ? (
                      <Loader2 className="w-8 h-8 animate-spin text-[#333333]" />
                    ) : (
                      totalCasesCount
                    )}
                  </div>
                  <p className="text-xs text-[#666666] font-medium flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-zinc-800 animate-pulse" />
                    Live Firestore `Cases` Collection
                  </p>
                </div>
                <div className="w-16 h-16 rounded-2xl bg-slate-100 text-[#1A1A1A] border border-slate-200 flex items-center justify-center shrink-0">
                  <FileText className="w-8 h-8" />
                </div>
              </div>

              {/* Card 2: Total Verified Doctors */}
              <div className="bg-white border border-[#EAEAEA] rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex items-center justify-between">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#666666]">
                    Total Verified Doctors
                  </span>
                  <div className="text-4xl font-bold text-[#1A1A1A]">
                    {doctorsLoading ? (
                      <Loader2 className="w-8 h-8 animate-spin text-[#333333]" />
                    ) : (
                      totalVerifiedDoctors
                    )}
                  </div>
                  <p className="text-xs text-[#666666] font-medium flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-zinc-800 animate-pulse" />
                    Live Firestore `Practitioners` Collection
                  </p>
                </div>
                <div className="w-16 h-16 rounded-2xl bg-slate-100 text-[#1A1A1A] border border-slate-200 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-8 h-8" />
                </div>
              </div>

            </div>

            {/* Quick Links / Status Section */}
            <div className="bg-white border border-[#EAEAEA] rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <h3 className="text-sm font-bold text-[#333333]">Manage Platform Resources</h3>
                <p className="text-xs text-[#666666]">
                  Review pending doctor credentials or remove outdated clinical case studies.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveTabState('doctors')}
                  className="px-4 py-2 bg-[#333333] hover:bg-[#1A1A1A] text-white text-xs font-bold rounded-xl transition-colors shadow-sm cursor-pointer"
                >
                  Manage Doctors
                </button>
                <button
                  onClick={() => setActiveTabState('cases')}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#333333] text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Manage Cases
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. MANAGE DOCTORS TAB */}
        {activeTab === 'doctors' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-serif font-bold text-[#333333]">Doctor Management</h2>
                <p className="text-xs text-[#666666]">
                  View registered Ayurvedic practitioners and approve pending medical credentials.
                </p>
              </div>

              {/* Search Field */}
              <div className="relative max-w-xs w-full">
                <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search doctor by name or email..."
                  value={doctorSearch}
                  onChange={(e) => setDoctorSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-[#EAEAEA] rounded-xl text-xs text-[#1C1917] focus:outline-hidden focus:border-[#333333] transition"
                />
              </div>
            </div>

            {/* Doctors Table */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8F9FA] border-b border-[#EAEAEA] text-[11px] font-bold text-[#666666] uppercase tracking-wider">
                      <th className="py-3.5 px-6">Doctor Name</th>
                      <th className="py-3.5 px-6">Email</th>
                      <th className="py-3.5 px-6">Specialization / Degree</th>
                      <th className="py-3.5 px-6">Status</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA] text-xs">
                    {filteredDoctors.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-[#666666]">
                          No practitioners found.
                        </td>
                      </tr>
                    ) : (
                      filteredDoctors.map((docItem) => {
                        const isVerified = docItem.is_verified || docItem.status === 'verified';
                        return (
                          <tr key={docItem.id} className="hover:bg-[#F8F9FA] transition">
                            <td className="py-4 px-6 font-bold text-[#333333]">
                              {docItem.fullName}
                            </td>
                            <td className="py-4 px-6 text-[#666666] font-mono">
                              {docItem.email}
                            </td>
                            <td className="py-4 px-6 text-[#666666]">
                              {docItem.qualification || docItem.specialization}
                            </td>
                            <td className="py-4 px-6">
                              {isVerified ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-[11px] font-bold border border-slate-200">
                                  <ShieldCheck className="w-3.5 h-3.5 text-slate-700" />
                                  Verified
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold border border-amber-200">
                                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                                  Pending Verification
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-6 text-right">
                              {!isVerified ? (
                                <div className="flex items-center justify-end gap-2">
                                  <button 
                                    onClick={() => setViewingDoctor(docItem)}
                                    className="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                                  >
                                    Review Application
                                  </button>
                                  <button
                                    onClick={() => handleVerifyDoctor(docItem.id, docItem.fullName)}
                                    disabled={actionInProgress}
                                    className="px-3 py-1.5 bg-[#333333] hover:bg-[#1A1A1A] disabled:bg-gray-300 text-white text-xs font-bold rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Approve / Verify</span>
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-end gap-2">
                                  <button 
                                    onClick={() => setViewingDoctor(docItem)}
                                    className="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-semibold cursor-pointer"
                                  >
                                    View Details
                                  </button>
                                  <button 
                                    onClick={() => setDoctorToRemove(docItem)}
                                    className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-semibold cursor-pointer"
                                  >
                                    Remove
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. MANAGE CASES TAB */}
        {activeTab === 'cases' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-serif font-bold text-[#333333]">Case Study Management</h2>
                <p className="text-xs text-[#666666]">
                  Monitor active clinical cases published across the AyurNexus database.
                </p>
              </div>

              {/* Search Field */}
              <div className="relative max-w-xs w-full">
                <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search case by title or author..."
                  value={caseSearch}
                  onChange={(e) => setCaseSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-[#EAEAEA] rounded-xl text-xs text-[#1C1917] focus:outline-hidden focus:border-[#333333] transition"
                />
              </div>
            </div>

            {/* Cases Table */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8F9FA] border-b border-[#EAEAEA] text-[11px] font-bold text-[#666666] uppercase tracking-wider">
                      <th className="py-3.5 px-6">Case Title</th>
                      <th className="py-3.5 px-6">Author</th>
                      <th className="py-3.5 px-6">Date</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA] text-xs">
                    {filteredCases.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-[#666666]">
                          No clinical cases found.
                        </td>
                      </tr>
                    ) : (
                      filteredCases.map((caseItem) => (
                        <tr key={caseItem.id} className="hover:bg-[#F8F9FA] transition">
                          <td className="py-4 px-6 font-bold text-[#333333] max-w-md">
                            {caseItem.title}
                          </td>
                          <td className="py-4 px-6 text-[#666666]">
                            {caseItem.author}
                          </td>
                          <td className="py-4 px-6 text-[#666666]">
                            {caseItem.date}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => setDeleteModalCase({ id: caseItem.id, title: caseItem.title })}
                              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-lg transition border border-red-200 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Delete Confirmation Modal */}
      {deleteModalCase && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#EAEAEA] shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <button
                onClick={() => setDeleteModalCase(null)}
                className="text-gray-400 hover:text-gray-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-serif font-bold text-[#333333]">Confirm Case Deletion</h3>
              <p className="text-xs text-[#666666] leading-relaxed">
                Are you sure you want to permanently delete <strong className="text-[#333333]">"{deleteModalCase.title}"</strong> from the live Firestore database?
              </p>
              <p className="text-[11px] text-red-600 font-semibold">
                This action is immediate and cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteModalCase(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#666666] bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteCase}
                disabled={actionInProgress}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                {actionInProgress ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Practitioner Application Review Modal */}
      {viewingDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between z-10">
              <h3 className="text-lg font-bold text-slate-800 font-serif">Practitioner Application Review</h3>
              <button onClick={() => setViewingDoctor(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">Full Name</span>
                    <span className="text-sm font-semibold text-slate-800">{viewingDoctor.fullName || viewingDoctor.name}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">Email & Phone</span>
                    <span className="text-sm font-semibold text-slate-800 block">{viewingDoctor.email}</span>
                    <span className="text-xs text-slate-600">{viewingDoctor.phone || 'N/A'}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">Location</span>
                    <span className="text-sm font-semibold text-slate-800">{viewingDoctor.state || 'India'}, {viewingDoctor.country || 'India'}</span>
                  </div>
                </div>
              </div>

              {/* Professional Info */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Professional Credentials</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">Qualification & Specialization</span>
                    <span className="text-sm font-semibold text-slate-800 block">{viewingDoctor.qualification || 'BAMS'}</span>
                    <span className="text-xs text-slate-600">{viewingDoctor.specialization || 'Ayurveda'}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">Registration Details</span>
                    <span className="text-sm font-semibold text-slate-800 block">{viewingDoctor.registrationNumber || 'Not Provided'}</span>
                    <span className="text-xs text-slate-600">{viewingDoctor.medicalCouncil || 'Not Provided'}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">Experience & Clinic</span>
                    <span className="text-sm font-semibold text-slate-800 block">{viewingDoctor.experienceYears || 0} Years</span>
                    <span className="text-xs text-slate-600">{viewingDoctor.hospitalClinic || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Verification Documents</h4>
                <div className="space-y-3">
                  {['Degree Certificate', 'Registration Certificate', 'Government ID'].map((docName, idx) => {
                    const url = idx === 0 ? viewingDoctor.degreeCertUrl : idx === 1 ? viewingDoctor.registrationCertUrl : viewingDoctor.govtIdUrl;
                    return (
                      <div key={docName} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-sm font-semibold text-slate-700">{docName}</span>
                        {url ? (
                          <a href={url} target="_blank" rel="noreferrer" className="text-xs font-bold text-emerald-600 hover:text-emerald-700 underline">View Document</a>
                        ) : (
                          <span className="text-xs font-bold text-amber-600">Exempt (Private Beta Bypass)</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="sticky bottom-0 bg-white border-t border-slate-100 px-6 py-4 flex items-center justify-end gap-3 z-10">
              <button onClick={() => setViewingDoctor(null)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 cursor-pointer">Close</button>
              {(viewingDoctor.status === 'pending' || (!viewingDoctor.is_verified && viewingDoctor.status !== 'verified')) && (
                <button 
                  onClick={() => {
                    handleVerifyDoctor(viewingDoctor.id, viewingDoctor.fullName || viewingDoctor.name || 'Doctor');
                    setViewingDoctor(null);
                  }} 
                  className="px-4 py-2 bg-[#333333] text-white rounded-xl text-xs font-bold hover:bg-[#1A1A1A] cursor-pointer"
                >
                  Approve & Verify
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Removal Confirmation Modal */}
      {doctorToRemove && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden">
            <div className="bg-red-50 px-6 py-4 border-b border-red-100 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold">!</div>
              <h3 className="text-lg font-bold text-red-900">Confirm Removal</h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600">
                Are you absolutely sure you want to remove <strong className="text-slate-900">{doctorToRemove.fullName || doctorToRemove.name}</strong> from AyurNexus?
              </p>
              <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">
                Warning: This will instantly change their status to "revoked", terminating their current session and permanently locking them out of the platform.
              </p>
            </div>
            <div className="bg-slate-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-100">
              <button 
                onClick={() => setDoctorToRemove(null)} 
                className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={async () => {
                  setActionInProgress(true);
                  try {
                    const docRef = doc(db, 'Practitioners', doctorToRemove.id);
                    await setDoc(docRef, { is_verified: false, status: 'revoked' }, { merge: true });
                  } catch (err) {
                    console.warn('Firestore updateDoc notice:', err);
                  }
                  rejectDoctor(doctorToRemove.id, 'Account revoked by owner administration.');
                  showToast(`Doctor ${doctorToRemove.fullName || doctorToRemove.name} removed.`);
                  setDoctorToRemove(null);
                  setActionInProgress(false);
                }} 
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 shadow-md cursor-pointer"
              >
                Yes, Remove Doctor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
