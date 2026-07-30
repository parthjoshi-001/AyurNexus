import React, { useState, useEffect, useMemo } from 'react';
import { useApp, OWNER_EMAIL } from '../../context/AppContext';
import { db } from '../../lib/firebaseConfig';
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

  const handleSignOut = () => {
    sessionStorage.removeItem('owner_auth');
    setActiveTab('landing');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917] font-sans flex flex-col">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#064E3B] text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-emerald-600 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Brand Bar */}
      <header className="bg-white border-b border-[#E8E2D8] sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo & Owner Badge */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#064E3B] flex items-center justify-center text-white font-serif font-bold text-lg shadow-xs">
                  A
                </div>
                <div>
                  <h1 className="font-serif font-bold text-lg text-[#1C1917] leading-tight">
                    AyurNexus
                  </h1>
                  <p className="text-[10px] font-semibold text-[#064E3B] uppercase tracking-wider">
                    Owner Administration
                  </p>
                </div>
              </div>

              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                Live Firestore Sync
              </span>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => setActiveTabState('overview')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  activeTab === 'overview'
                    ? 'bg-[#064E3B] text-white shadow-xs'
                    : 'text-[#57534E] hover:bg-[#F4F0EA] hover:text-[#1C1917]'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Overview</span>
              </button>

              <button
                onClick={() => setActiveTabState('doctors')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  activeTab === 'doctors'
                    ? 'bg-[#064E3B] text-white shadow-xs'
                    : 'text-[#57534E] hover:bg-[#F4F0EA] hover:text-[#1C1917]'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Manage Doctors</span>
              </button>

              <button
                onClick={() => setActiveTabState('cases')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  activeTab === 'cases'
                    ? 'bg-[#064E3B] text-white shadow-xs'
                    : 'text-[#57534E] hover:bg-[#F4F0EA] hover:text-[#1C1917]'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Manage Cases</span>
              </button>
            </nav>

            {/* User Info & Exit */}
            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-xs font-bold text-[#1C1917]">Master Owner</span>
                <span className="text-[10px] text-[#78716C] font-mono">{OWNER_EMAIL}</span>
              </div>

              <button
                onClick={handleSignOut}
                title="Exit Owner Session"
                className="p-2 rounded-xl text-[#78716C] hover:text-red-700 hover:bg-red-50 transition border border-transparent hover:border-red-200 flex items-center gap-1 text-xs font-semibold cursor-pointer"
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
              <h2 className="text-2xl font-serif font-bold text-[#1C1917]">System Overview</h2>
              <p className="text-xs text-[#78716C]">
                Real-time snapshot of live clinical cases and verified practitioners connected to Firestore.
              </p>
            </div>

            {/* Two Clean Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Card 1: Total Cases */}
              <div className="bg-white p-8 rounded-2xl border border-[#E8E2D8] shadow-xs flex items-center justify-between transition hover:shadow-md">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
                    Total Published Cases
                  </span>
                  <div className="text-4xl font-serif font-bold text-[#1C1917]">
                    {casesLoading ? (
                      <Loader2 className="w-8 h-8 animate-spin text-[#064E3B]" />
                    ) : (
                      totalCasesCount
                    )}
                  </div>
                  <p className="text-xs text-[#064E3B] font-medium flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Live Firestore `Cases` Collection
                  </p>
                </div>
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#064E3B] border border-emerald-100 flex items-center justify-center shrink-0">
                  <FileText className="w-8 h-8" />
                </div>
              </div>

              {/* Card 2: Total Verified Doctors */}
              <div className="bg-white p-8 rounded-2xl border border-[#E8E2D8] shadow-xs flex items-center justify-between transition hover:shadow-md">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
                    Total Verified Doctors
                  </span>
                  <div className="text-4xl font-serif font-bold text-[#1C1917]">
                    {doctorsLoading ? (
                      <Loader2 className="w-8 h-8 animate-spin text-[#064E3B]" />
                    ) : (
                      totalVerifiedDoctors
                    )}
                  </div>
                  <p className="text-xs text-[#064E3B] font-medium flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Live Firestore `Practitioners` Collection
                  </p>
                </div>
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#064E3B] border border-emerald-100 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-8 h-8" />
                </div>
              </div>

            </div>

            {/* Quick Links / Status Section */}
            <div className="bg-white p-6 rounded-2xl border border-[#E8E2D8] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <h3 className="text-sm font-bold text-[#1C1917]">Manage Platform Resources</h3>
                <p className="text-xs text-[#78716C]">
                  Review pending doctor credentials or remove outdated clinical case studies.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveTabState('doctors')}
                  className="px-4 py-2 bg-[#064E3B] hover:bg-[#047857] text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
                >
                  Manage Doctors
                </button>
                <button
                  onClick={() => setActiveTabState('cases')}
                  className="px-4 py-2 bg-[#F4F0EA] hover:bg-[#E8E2D8] text-[#1C1917] text-xs font-bold rounded-xl transition cursor-pointer"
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
                <h2 className="text-2xl font-serif font-bold text-[#1C1917]">Doctor Management</h2>
                <p className="text-xs text-[#78716C]">
                  View registered Ayurvedic practitioners and approve pending medical credentials.
                </p>
              </div>

              {/* Search Field */}
              <div className="relative max-w-xs w-full">
                <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search doctor by name or email..."
                  value={doctorSearch}
                  onChange={(e) => setDoctorSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-[#E8E2D8] rounded-xl text-xs text-[#1C1917] focus:outline-hidden focus:border-[#064E3B] transition"
                />
              </div>
            </div>

            {/* Doctors Table */}
            <div className="bg-white rounded-2xl border border-[#E8E2D8] shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#E8E2D8] text-[11px] font-bold text-[#78716C] uppercase tracking-wider">
                      <th className="py-3.5 px-6">Doctor Name</th>
                      <th className="py-3.5 px-6">Email</th>
                      <th className="py-3.5 px-6">Specialization / Degree</th>
                      <th className="py-3.5 px-6">Status</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E2D8] text-xs">
                    {filteredDoctors.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-[#78716C]">
                          No practitioners found.
                        </td>
                      </tr>
                    ) : (
                      filteredDoctors.map((docItem) => {
                        const isVerified = docItem.is_verified || docItem.status === 'verified';
                        return (
                          <tr key={docItem.id} className="hover:bg-[#FAF8F5] transition">
                            <td className="py-4 px-6 font-bold text-[#1C1917]">
                              {docItem.fullName}
                            </td>
                            <td className="py-4 px-6 text-[#57534E] font-mono">
                              {docItem.email}
                            </td>
                            <td className="py-4 px-6 text-[#57534E]">
                              {docItem.qualification || docItem.specialization}
                            </td>
                            <td className="py-4 px-6">
                              {isVerified ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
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
                                <button
                                  onClick={() => handleVerifyDoctor(docItem.id, docItem.fullName)}
                                  disabled={actionInProgress}
                                  className="px-3 py-1.5 bg-[#064E3B] hover:bg-[#047857] disabled:bg-gray-300 text-white text-xs font-bold rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Approve / Verify</span>
                                </button>
                              ) : (
                                <span className="text-[11px] text-[#78716C] font-semibold italic">
                                  Verified Practitioner
                                </span>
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
                <h2 className="text-2xl font-serif font-bold text-[#1C1917]">Case Study Management</h2>
                <p className="text-xs text-[#78716C]">
                  Monitor active clinical cases published across the AyurNexus database.
                </p>
              </div>

              {/* Search Field */}
              <div className="relative max-w-xs w-full">
                <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search case by title or author..."
                  value={caseSearch}
                  onChange={(e) => setCaseSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-[#E8E2D8] rounded-xl text-xs text-[#1C1917] focus:outline-hidden focus:border-[#064E3B] transition"
                />
              </div>
            </div>

            {/* Cases Table */}
            <div className="bg-white rounded-2xl border border-[#E8E2D8] shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#E8E2D8] text-[11px] font-bold text-[#78716C] uppercase tracking-wider">
                      <th className="py-3.5 px-6">Case Title</th>
                      <th className="py-3.5 px-6">Author</th>
                      <th className="py-3.5 px-6">Date</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E2D8] text-xs">
                    {filteredCases.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-[#78716C]">
                          No clinical cases found.
                        </td>
                      </tr>
                    ) : (
                      filteredCases.map((caseItem) => (
                        <tr key={caseItem.id} className="hover:bg-[#FAF8F5] transition">
                          <td className="py-4 px-6 font-bold text-[#1C1917] max-w-md">
                            {caseItem.title}
                          </td>
                          <td className="py-4 px-6 text-[#57534E]">
                            {caseItem.author}
                          </td>
                          <td className="py-4 px-6 text-[#78716C]">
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
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#E8E2D8] shadow-2xl space-y-4">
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
              <h3 className="text-lg font-serif font-bold text-[#1C1917]">Confirm Case Deletion</h3>
              <p className="text-xs text-[#57534E] leading-relaxed">
                Are you sure you want to permanently delete <strong className="text-[#1C1917]">"{deleteModalCase.title}"</strong> from the live Firestore database?
              </p>
              <p className="text-[11px] text-red-600 font-semibold">
                This action is immediate and cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteModalCase(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#57534E] bg-[#F4F0EA] hover:bg-[#E8E2D8] transition cursor-pointer"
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
    </div>
  );
};
