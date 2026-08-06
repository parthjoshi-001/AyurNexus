import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { db, auth } from '../../lib/firebaseConfig';
import { collection, onSnapshot, doc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  PlusCircle, 
  User, 
  FileText, 
  Bookmark, 
  Bell, 
  Pencil, 
  Trash2, 
  Eye, 
  X, 
  Loader2, 
  CheckCircle2, 
  Lock, 
  Reply, 
  Building2, 
  Award, 
  Sparkles,
  Settings,
  BookOpen
} from 'lucide-react';
import { ClinicalCase } from '../../types';

export const DoctorDashboard: React.FC = () => {
  const { 
    currentUser, 
    setActiveTab, 
    openCaseDetail, 
    cases, 
    bookmarks, 
    notifications, 
    openDoctorProfile,
    editDoctorProfile,
    deleteCase,
    editCase,
    sendMobileOtp,
    verifyMobileOtp
  } = useApp();

  // Active Tab State inside Dashboard
  const [activeSubTab, setActiveSubTab] = useState<'cases' | 'bookmarks' | 'notifications'>('cases');

  // Side-Drawer / Modal for Editing Profile
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileToast, setProfileToast] = useState<string | null>(null);

  // Editable Profile Form States
  const [editHospitalClinic, setEditHospitalClinic] = useState('');
  const [editExperienceYears, setEditExperienceYears] = useState<number | string>('');
  const [editSpecialization, setEditSpecialization] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editBio, setEditBio] = useState('');

  // Phone OTP Re-verification state in profile edit
  const [phoneChanged, setPhoneChanged] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isPhoneOtpVerified, setIsPhoneOtpVerified] = useState(true);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpStatusMsg, setOtpStatusMsg] = useState('');

  // Modal State for Editing a Case
  const [editingCase, setEditingCase] = useState<ClinicalCase | null>(null);
  const [caseTitleInput, setCaseTitleInput] = useState('');
  const [diseaseAyurvedicInput, setDiseaseAyurvedicInput] = useState('');
  const [diseaseModernInput, setDiseaseModernInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [isSavingCase, setIsSavingCase] = useState(false);

  // Modal State for Deleting a Case
  const [deletingCaseId, setDeletingCaseId] = useState<string | null>(null);
  const [isDeletingCase, setIsDeletingCase] = useState(false);

  // Synchronize currentUser fields into edit profile state when opening drawer
  useEffect(() => {
    if (currentUser) {
      setEditHospitalClinic(currentUser.hospitalClinic || '');
      setEditExperienceYears(currentUser.experienceYears || 0);
      setEditSpecialization(currentUser.specialization || 'Ayurvedic Medicine');
      setEditPhone(currentUser.phone || '');
      setEditBio(currentUser.bio || '');
      setPhoneChanged(false);
      setOtpSent(false);
      setIsPhoneOtpVerified(true);
    }
  }, [currentUser, isEditDrawerOpen]);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] py-20 px-4 text-center flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl border border-[#EAEAEA] max-w-md mx-auto space-y-4 shadow-sm">
          <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-xl font-bold text-[#333333]">Doctor Authentication Required</h3>
          <p className="text-xs text-[#666666]">Please login or register as a verified Ayurvedic doctor to access your clinical dashboard.</p>
          <button
            onClick={() => setActiveTab('login')}
            className="w-full py-3 rounded-xl bg-[#333333] text-white text-xs font-bold hover:bg-[#1A1A1A] transition cursor-pointer"
          >
            Proceed to Doctor Login
          </button>
        </div>
      </div>
    );
  }

  const [firestoreCases, setFirestoreCases] = useState<any[]>([]);
  const [livePractitioner, setLivePractitioner] = useState<any>(null);

  // Real-time onSnapshot listener for logged-in Practitioner document
  useEffect(() => {
    if (!currentUser?.id) return;
    try {
      const docRef = doc(db, 'Practitioners', currentUser.id);
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          setLivePractitioner(docSnap.data());
        }
      }, (err) => {
        console.warn('DoctorDashboard livePractitioner notice:', err);
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn('Firestore practitioner listener error:', e);
    }
  }, [currentUser?.id]);

  // Compute effective doctor object merged from context and real-time Firestore
  const effectiveDoctor = useMemo(() => {
    return {
      ...currentUser,
      ...(livePractitioner || {})
    };
  }, [currentUser, livePractitioner]);

  const isVerified = Boolean(
    effectiveDoctor.is_verified || effectiveDoctor.status === 'verified'
  );

  const isPending = !isVerified && (
    effectiveDoctor.status === 'pending' ||
    effectiveDoctor.status === 'beta_bypass_unverified' ||
    !effectiveDoctor.is_verified
  );

  // Real-time onSnapshot listener for Firestore Cases
  useEffect(() => {
    try {
      const casesRef = collection(db, 'Cases');
      const unsubscribe = onSnapshot(casesRef, (snapshot) => {
        const docs = snapshot.docs.map(docSnap => ({
          id: docSnap.id,
          ...docSnap.data()
        }));
        setFirestoreCases(docs);
      }, (err) => {
        console.warn('DoctorDashboard onSnapshot notice:', err);
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn('Firestore subscription error in DoctorDashboard:', e);
    }
  }, []);

  const allCases = useMemo(() => {
    const map = new Map<string, any>();
    cases.forEach(c => map.set(c.id, c));
    firestoreCases.forEach(c => map.set(c.id, c));
    return Array.from(map.values());
  }, [cases, firestoreCases]);

  const myCases = useMemo(() => {
    if (!currentUser) return [];
    return allCases.filter(c => c.doctorId === currentUser.id);
  }, [allCases, currentUser]);

  const bookmarkedCases = useMemo(() => {
    return allCases.filter(c => bookmarks.includes(c.id));
  }, [allCases, bookmarks]);

  // Word count check for Bio (max 200 words)
  const bioWordCount = editBio.trim() ? editBio.trim().split(/\s+/).length : 0;

  // Handle Phone input change in profile edit
  const handlePhoneInputChange = (newPhone: string) => {
    setEditPhone(newPhone);
    if (newPhone.trim() !== currentUser.phone?.trim()) {
      setPhoneChanged(true);
      setIsPhoneOtpVerified(false);
    } else {
      setPhoneChanged(false);
      setIsPhoneOtpVerified(true);
    }
  };

  // Trigger Phone OTP send
  const handleSendProfileOtp = async () => {
    if (!editPhone || editPhone.trim().length < 8) {
      setOtpStatusMsg('Please enter a valid phone number.');
      return;
    }
    setIsSendingOtp(true);
    setOtpStatusMsg('');
    try {
      const res = await sendMobileOtp(editPhone);
      if (res.success) {
        setOtpSent(true);
        setOtpStatusMsg('OTP code sent to phone.');
      } else {
        setOtpStatusMsg(res.error || 'Error sending OTP code.');
      }
    } catch {
      setOtpStatusMsg('Failed to send OTP code.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Verify Phone OTP
  const handleVerifyProfileOtp = async () => {
    if (!otpCode || otpCode.trim().length < 4) {
      setOtpStatusMsg('Enter 6-digit OTP code.');
      return;
    }
    setIsVerifyingOtp(true);
    setOtpStatusMsg('');
    try {
      const res = await verifyMobileOtp(editPhone, otpCode);
      if (res.success && res.phone_verified) {
        setIsPhoneOtpVerified(true);
        setPhoneChanged(false);
        setOtpStatusMsg('Phone verified successfully!');
      } else {
        setOtpStatusMsg(res.error || 'Invalid OTP code.');
      }
    } catch {
      setOtpStatusMsg('Verification error.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Save Profile Handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bioWordCount > 200) {
      alert('Short Bio cannot exceed 200 words.');
      return;
    }
    if (phoneChanged && !isPhoneOtpVerified) {
      alert('Please complete phone OTP verification for your new mobile number.');
      return;
    }

    setIsSavingProfile(true);

    // Simulate database update delay
    await new Promise(res => setTimeout(res, 600));

    editDoctorProfile(currentUser.id, {
      avatarUrl: currentUser.avatarUrl,
      hospitalClinic: editHospitalClinic,
      experienceYears: Number(editExperienceYears) || 0,
      specialization: editSpecialization,
      phone: editPhone,
      bio: editBio
    });

    setIsSavingProfile(false);
    setIsEditDrawerOpen(false);

    // Show success toast
    setProfileToast('Practitioner Profile Updated Successfully');
    setTimeout(() => setProfileToast(null), 3500);
  };

  // Delete Case Handler (Opens Confirmation Modal)
  const handleDeleteCaseClick = (caseId: string) => {
    setDeletingCaseId(caseId);
  };

  // Confirm Case Delete Execution
  const handleConfirmDelete = async () => {
    if (!deletingCaseId) return;
    setIsDeletingCase(true);

    // Simulate backend deletion processing
    await new Promise(res => setTimeout(res, 350));

    deleteCase(deletingCaseId);

    setIsDeletingCase(false);
    setDeletingCaseId(null);

    // Bottom-centered Toast Notification
    setProfileToast('Clinical case removed successfully.');
    setTimeout(() => setProfileToast(null), 3500);
  };

  // Open Edit Case Modal
  const handleOpenEditCaseModal = (c: ClinicalCase) => {
    setEditingCase(c);
    setCaseTitleInput(c.title);
    setDiseaseAyurvedicInput(c.disease?.ayurvedicName || '');
    setDiseaseModernInput(c.disease?.modernName || '');
    setCategoryInput(c.disease?.category || '');
    setNotesInput(c.personalNotes?.privateDoctorNotes || '');
  };

  // Save Case Edit Handler
  const handleSaveCaseEdit = async () => {
    if (!editingCase) return;
    setIsSavingCase(true);
    await new Promise(res => setTimeout(res, 400));

    editCase(editingCase.id, {
      title: caseTitleInput,
      disease: {
        ...editingCase.disease,
        ayurvedicName: diseaseAyurvedicInput,
        modernName: diseaseModernInput,
        category: categoryInput
      },
      personalNotes: {
        ...editingCase.personalNotes,
        privateDoctorNotes: notesInput
      }
    });

    setIsSavingCase(false);
    setEditingCase(null);
    setProfileToast('Case study details updated.');
    setTimeout(() => setProfileToast(null), 3500);
  };

  // BRUTAL SECURITY LOCK 2: If status is revoked, instantly block and logout.
  if (currentUser?.status === 'revoked' || currentUser?.status === 'banned') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl border border-red-200 p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-slate-900">Access Revoked</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            You have been removed from the AyurNexus environment by the platform administration. 
            Your credentials are no longer valid, and your session has been terminated.
          </p>
          <button 
            onClick={() => {
              if (typeof auth?.signOut === 'function') auth.signOut();
              window.location.href = '/'; 
            }}
            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition cursor-pointer"
          >
            Acknowledge & Exit
          </button>
        </div>
      </div>
    );
  }

  // BRUTAL SECURITY LOCK: If status is not active/verified, block the entire screen.
  if (currentUser?.status === 'pending' || currentUser?.submissionStatus === 'pending') {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-[#EAEAEA] p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-slate-900">Account Pending Verification</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your AyurNexus practitioner account is currently under review by the administration team. 
            You cannot upload cases or view the clinical repository until your medical credentials have been verified.
          </p>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500 text-left">
            <strong>Note:</strong> Verification typically takes 12-24 hours. You will receive an email once your dashboard is unlocked.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Global Toast Notification (Bottom-Centered) */}
        {typeof document !== 'undefined' && createPortal(
          <AnimatePresence>
            {profileToast && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] bg-[#333333] text-white px-5 py-3 rounded-xl shadow-xl border border-[#444444] text-xs font-semibold flex items-center gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{profileToast}</span>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

        {/* Verification Pending / Locked Screen when isPending is true */}
        {isPending && (
          <div className="bg-white rounded-2xl border border-amber-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-amber-900 uppercase tracking-wider flex items-center gap-2">
                    <span>Doctor Verification Pending</span>
                    <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[10px] font-bold">
                      <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse"></span>
                      Real-time Listener Active
                    </span>
                  </h3>
                  <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                    Your medical qualification documents and state council registration are currently under review by the Master Owner. Case study publishing and profile modification tools are locked until verification completes.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('search')}
                className="px-4 py-2 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 text-xs font-bold transition whitespace-nowrap cursor-pointer shrink-0"
              >
                Browse Public Repository
              </button>
            </div>

            {/* Submitted Application Payload Overview */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-[#333333] uppercase tracking-wider border-b border-[#EAEAEA] pb-2">
                Submitted Doctor Application Payload
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                  <span className="text-[10px] font-bold text-[#777777] uppercase">Full Name & Qualification</span>
                  <p className="font-bold text-[#333333] text-sm">{effectiveDoctor.fullName}</p>
                  <p className="text-[#666666]">{effectiveDoctor.qualification} ({effectiveDoctor.specialization || 'Ayurveda'})</p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                  <span className="text-[10px] font-bold text-[#777777] uppercase">Council & License Number</span>
                  <p className="font-mono font-bold text-[#333333] text-sm">{effectiveDoctor.registrationNumber || effectiveDoctor.medical_registration_number || 'REG-PENDING'}</p>
                  <p className="text-[#666666]">{effectiveDoctor.medicalCouncil || 'State Medical Council'}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                  <span className="text-[10px] font-bold text-[#777777] uppercase">Contact & Verification</span>
                  <p className="font-semibold text-[#333333]">{effectiveDoctor.email}</p>
                  <p className="text-[#666666]">{effectiveDoctor.phone}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                  <span className="text-[10px] font-bold text-[#777777] uppercase">Clinical Experience & Hospital</span>
                  <p className="font-bold text-[#333333]">{effectiveDoctor.experienceYears || 0} Years Experience</p>
                  <p className="text-[#666666]">{effectiveDoctor.hospitalClinic || 'Private Clinical Practice'}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                  <span className="text-[10px] font-bold text-[#777777] uppercase">Application Status</span>
                  <p className="font-bold text-amber-700 uppercase">{effectiveDoctor.status || 'pending'}</p>
                  <p className="text-[10px] text-[#777777]">Submitted: {effectiveDoctor.joinedDate || 'Recently'}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                  <span className="text-[10px] font-bold text-[#777777] uppercase">Uploaded Documents</span>
                  <p className="text-xs text-[#333333] font-medium">Degree Cert • Reg License • Govt ID</p>
                  <p className="text-[10px] text-emerald-600 font-semibold">Attached & Ready for Audit</p>
                </div>
              </div>
            </div>

            {effectiveDoctor.rejectionReason && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 space-y-1 text-xs">
                <h5 className="font-bold text-red-800">Verification Rejection Reason:</h5>
                <p>{effectiveDoctor.rejectionReason}</p>
              </div>
            )}
          </div>
        )}

        {/* 1. Profile Header Section (Top Card - Clean Minimalist Light Theme) */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            
            {/* Left Column: Practitioner Info Stacked */}
            <div className="space-y-3 max-w-3xl">
              
              {/* Doctor Name & Verified Badge */}
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#333333] tracking-tight">
                  {currentUser.fullName}
                </h1>

                {/* Verified Badge (Unique Blue Theme #0A66C2) */}
                {currentUser.status === 'verified' ? (
                  <div className="bg-[#0A66C2] text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-xs border border-[#0055A5]">
                    <ShieldCheck className="w-3.5 h-3.5 text-white shrink-0" />
                    <span>Verified Practitioner</span>
                  </div>
                ) : (
                  <div className="bg-amber-100 text-amber-800 border border-amber-300 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>Pending Verification</span>
                  </div>
                )}
              </div>

              {/* Stacked Qualification, Specialization, Hospital, Medical Council */}
              <div className="space-y-1 text-xs sm:text-sm text-[#555555]">
                <p className="font-semibold text-[#333333] flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#777777] shrink-0" />
                  <span>{currentUser.qualification}</span>
                  <span className="text-[#999999]">•</span>
                  <span>{currentUser.specialization || 'Ayurvedic Medicine'}</span>
                  {currentUser.experienceYears ? (
                    <>
                      <span className="text-[#999999]">•</span>
                      <span>{currentUser.experienceYears} Years Clinical Experience</span>
                    </>
                  ) : null}
                </p>

                <p className="text-[#666666] flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#777777] shrink-0" />
                  <span>{currentUser.hospitalClinic || 'Private Clinical Practice'}</span>
                </p>

                <p className="text-[#777777] text-xs">
                  <span className="font-medium text-[#555555]">{currentUser.medicalCouncil || 'State Medical Council'}</span>
                  {' '}
                  <span>(Reg: {currentUser.registrationNumber || currentUser.medical_registration_number || 'N/A'})</span>
                </p>
              </div>

            </div>

            {/* Right Column: Three Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0 pt-1 lg:pt-0">
              <button
                onClick={() => setActiveTab('upload')}
                className="px-4 py-2.5 rounded-xl bg-[#333333] text-white hover:bg-[#1A1A1A] text-xs font-semibold transition flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Upload Clinical Case</span>
              </button>

              <button
                onClick={() => openDoctorProfile(currentUser.id)}
                className="px-4 py-2.5 rounded-xl border border-[#EAEAEA] text-[#333333] hover:bg-[#F8F9FA] text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
              >
                <User className="w-4 h-4 text-[#666666]" />
                <span>Public Profile</span>
              </button>

              <button
                onClick={() => setIsEditDrawerOpen(true)}
                className="px-4 py-2.5 rounded-xl border border-[#EAEAEA] text-[#333333] hover:bg-[#F8F9FA] text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
              >
                <Settings className="w-4 h-4 text-[#666666]" />
                <span>Edit Profile</span>
              </button>
            </div>

          </div>

          {/* Metrics Horizontal Flex Row (ONLY Published Cases and Saved Bookmarks) */}
          <div className="pt-5 border-t border-[#EAEAEA] flex items-center gap-8 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <span className="text-[#666666] font-medium">Published Cases:</span>
              <span className="font-bold text-[#333333] bg-[#F8F9FA] px-2.5 py-1 rounded-lg border border-[#EAEAEA]">
                {currentUser.casesUploadedCount || myCases.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[#666666] font-medium">Saved Bookmarks:</span>
              <span className="font-bold text-[#333333] bg-[#F8F9FA] px-2.5 py-1 rounded-lg border border-[#EAEAEA]">
                {bookmarks.length}
              </span>
            </div>
          </div>

        </div>

        {/* 2. Dashboard Content Area (Tabbed Interface) */}
        <div className="space-y-4">
          
          {/* Tab Navigation System */}
          <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-3">
            <button
              onClick={() => setActiveSubTab('cases')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'cases'
                  ? 'bg-[#333333] text-white shadow-xs'
                  : 'text-[#666666] hover:bg-white hover:text-[#333333]'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Manage Cases ({myCases.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('bookmarks')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'bookmarks'
                  ? 'bg-[#333333] text-white shadow-xs'
                  : 'text-[#666666] hover:bg-white hover:text-[#333333]'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Bookmarks ({bookmarkedCases.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('notifications')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer relative ${
                activeSubTab === 'notifications'
                  ? 'bg-[#333333] text-white shadow-xs'
                  : 'text-[#666666] hover:bg-white hover:text-[#333333]'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Notifications ({notifications.length})</span>
              {notifications.some(n => !n.read) && (
                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
              )}
            </button>
          </div>

          {/* Tab Content Panels */}
          <AnimatePresence mode="wait">
            
            {/* Tab 1: Manage Cases (Horizontal List Layout) */}
            {activeSubTab === 'cases' && (
              <motion.div
                key="cases-tab"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-3"
              >
                {myCases.length === 0 ? (
                  <div className="bg-white p-12 text-center rounded-2xl border border-[#EAEAEA] space-y-3">
                    <FileText className="w-10 h-10 text-[#A0A0A0] mx-auto" />
                    <h4 className="text-sm font-bold text-[#333333]">No Clinical Cases Documented Yet</h4>
                    <p className="text-xs text-[#666666] max-w-md mx-auto leading-relaxed">
                      Publish your first Ayurvedic treatment case study to share clinical insights with peer practitioners.
                    </p>
                    {currentUser.status === 'verified' && (
                      <button
                        onClick={() => setActiveTab('upload')}
                        className="mt-2 px-5 py-2.5 bg-[#333333] text-white rounded-xl text-xs font-bold hover:bg-[#1A1A1A] transition cursor-pointer"
                      >
                        Upload First Clinical Case
                      </button>
                    )}
                  </div>
                ) : (
                  myCases.map(c => (
                    <div
                      key={c.id}
                      className="bg-white rounded-2xl border border-[#EAEAEA] p-5 shadow-sm hover:border-[#CCCCCC] transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      {/* Left side details */}
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-bold text-[#333333] uppercase tracking-wider bg-[#F8F9FA] px-2.5 py-0.5 rounded-md border border-[#EAEAEA]">
                            {c.disease?.category || 'Clinical Case'}
                          </span>
                          <span className="text-[11px] text-[#666666]">
                            Published on {c.createdAt}
                          </span>
                        </div>

                        <h3 
                          onClick={() => openCaseDetail(c.id)}
                          className="text-base font-bold text-[#333333] hover:text-black cursor-pointer transition line-clamp-1"
                        >
                          {c.title}
                        </h3>

                        <p className="text-xs text-[#666666]">
                          <span className="font-semibold text-[#444444]">Prakriti:</span> {c.assessment?.prakriti || 'Vata-Pitta'}
                          {' • '}
                          <span className="font-semibold text-[#444444]">Dosha:</span> {c.assessment?.dosha || 'Vata'}
                          {c.outcome?.outcomeCategory && (
                            <>
                              {' • '}
                              <span className="text-emerald-700 font-medium">{c.outcome.outcomeCategory}</span>
                            </>
                          )}
                        </p>
                      </div>

                      {/* Right side actions: View, Edit, Delete */}
                      <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#EAEAEA]">
                        <button
                          onClick={() => openCaseDetail(c.id)}
                          className="px-3 py-2 rounded-xl border border-[#EAEAEA] hover:bg-[#F8F9FA] text-[#333333] text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                          title="View Case Report"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#555555]" />
                          <span>View</span>
                        </button>

                        <button
                          onClick={() => handleOpenEditCaseModal(c)}
                          className="px-3 py-2 rounded-xl border border-[#EAEAEA] hover:bg-[#F8F9FA] text-[#333333] text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                          title="Edit Case Details"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#555555]" />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={() => handleDeleteCaseClick(c.id)}
                          className="px-3 py-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                          title="Delete Case Report"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-600" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {/* Tab 2: Bookmarks (Horizontal List Layout) */}
            {activeSubTab === 'bookmarks' && (
              <motion.div
                key="bookmarks-tab"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-3"
              >
                {bookmarkedCases.length === 0 ? (
                  <div className="bg-white p-12 text-center rounded-2xl border border-[#EAEAEA] space-y-3">
                    <Bookmark className="w-10 h-10 text-[#A0A0A0] mx-auto" />
                    <h4 className="text-sm font-bold text-[#333333]">No Bookmarked Cases Saved</h4>
                    <p className="text-xs text-[#666666] max-w-md mx-auto leading-relaxed">
                      Bookmark reference clinical cases while browsing the repository to store them for quick consultation.
                    </p>
                    <button
                      onClick={() => setActiveTab('search')}
                      className="mt-2 px-5 py-2.5 bg-[#333333] text-white rounded-xl text-xs font-bold hover:bg-[#1A1A1A] transition cursor-pointer"
                    >
                      Browse Case Repository
                    </button>
                  </div>
                ) : (
                  bookmarkedCases.map(c => (
                    <div
                      key={c.id}
                      className="bg-white rounded-2xl border border-[#EAEAEA] p-5 shadow-sm hover:border-[#CCCCCC] transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 flex-1">
                        <span className="text-[10px] font-bold text-[#333333] uppercase tracking-wider bg-[#F8F9FA] px-2.5 py-0.5 rounded-md border border-[#EAEAEA]">
                          Saved Reference
                        </span>
                        <h3 
                          onClick={() => openCaseDetail(c.id)}
                          className="text-base font-bold text-[#333333] hover:text-black cursor-pointer transition line-clamp-1"
                        >
                          {c.title}
                        </h3>
                        <p className="text-xs text-[#666666]">
                          By Dr. {c.doctorName} • {c.disease?.ayurvedicName} ({c.disease?.modernName || 'Clinical Study'})
                        </p>
                      </div>

                      <div className="shrink-0">
                        <button
                          onClick={() => openCaseDetail(c.id)}
                          className="px-4 py-2 rounded-xl bg-[#333333] hover:bg-[#1A1A1A] text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Read Case Report</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {/* Tab 3: Notifications (Comment System Feed) */}
            {activeSubTab === 'notifications' && (
              <motion.div
                key="notifications-tab"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-3"
              >
                {notifications.length === 0 ? (
                  <div className="bg-white p-12 text-center rounded-2xl border border-[#EAEAEA] space-y-3">
                    <Bell className="w-10 h-10 text-[#A0A0A0] mx-auto" />
                    <h4 className="text-sm font-bold text-[#333333]">No Notifications Yet</h4>
                    <p className="text-xs text-[#666666] max-w-md mx-auto leading-relaxed">
                      You will receive notifications here when peer doctors comment on your clinical case reports.
                    </p>
                  </div>
                ) : (
                  notifications.map(n => {
                    const isComment = n.type === 'comment' || n.commentSnippet || n.message.includes('commented');
                    const targetCaseId = n.caseId || 'case-demo-1';

                    return (
                      <div 
                        key={n.id} 
                        className="bg-white rounded-2xl border border-[#EAEAEA] p-5 shadow-sm space-y-3"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-[#333333] shrink-0" />
                              <h4 className="text-sm font-bold text-[#333333]">
                                {n.title || n.message}
                              </h4>
                            </div>
                            <span className="text-[11px] text-[#888888] block pl-6">{n.date}</span>
                          </div>

                          {/* Action Reply Button routing directly to comment section */}
                          <button
                            onClick={() => openCaseDetail(targetCaseId)}
                            className="px-3.5 py-1.5 rounded-xl bg-[#333333] hover:bg-[#1A1A1A] text-white text-xs font-semibold transition flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
                          >
                            <Reply className="w-3.5 h-3.5" />
                            <span>Reply</span>
                          </button>
                        </div>

                        {/* Comment Snippet Display */}
                        {n.commentSnippet ? (
                          <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] text-xs text-[#555555] italic leading-relaxed ml-6">
                            "{n.commentSnippet}"
                          </div>
                        ) : isComment ? (
                          <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] text-xs text-[#555555] italic leading-relaxed ml-6">
                            "{n.message}"
                          </div>
                        ) : null}
                      </div>
                    );
                  })
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* 3. EDIT PROFILE SIDE-DRAWER */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {isEditDrawerOpen && (
            <div 
              className="fixed inset-0 z-[100] flex justify-end bg-black/40 backdrop-blur-[4px]"
              style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 }}
            >
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto"
              >
                
                {/* Drawer Header */}
                <div className="p-6 border-b border-[#EAEAEA] flex items-center justify-between sticky top-0 bg-white z-10">
                  <h2 className="text-lg font-bold text-[#333333]">Edit Practitioner Profile</h2>
                  <button
                    onClick={() => setIsEditDrawerOpen(false)}
                    className="p-2 rounded-xl text-[#666666] hover:bg-[#F8F9FA] transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Drawer Form Body */}
                <form onSubmit={handleSaveProfile} className="p-6 space-y-6 flex-1">
                  
                  {/* Locked Credentials Section */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 pb-1 border-b border-[#EAEAEA]">
                      <Lock className="w-4 h-4 text-[#777777]" />
                      <h3 className="text-xs font-bold text-[#333333] uppercase tracking-wider">
                        Verified Credentials (Locked)
                      </h3>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">
                          Full Name (Title)
                        </label>
                        <input
                          type="text"
                          readOnly
                          value={currentUser.fullName}
                          className="w-full p-2.5 rounded-xl bg-[#F3F4F6] border border-[#EAEAEA] text-[#777777] font-medium cursor-not-allowed outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">
                          Primary Qualification
                        </label>
                        <input
                          type="text"
                          readOnly
                          value={currentUser.qualification}
                          className="w-full p-2.5 rounded-xl bg-[#F3F4F6] border border-[#EAEAEA] text-[#777777] font-medium cursor-not-allowed outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#666666] mb-1">
                            Registration Number
                          </label>
                          <input
                            type="text"
                            readOnly
                            value={currentUser.registrationNumber || currentUser.medical_registration_number || 'N/A'}
                            className="w-full p-2.5 rounded-xl bg-[#F3F4F6] border border-[#EAEAEA] text-[#777777] font-medium cursor-not-allowed outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#666666] mb-1">
                            Medical Council
                          </label>
                          <input
                            type="text"
                            readOnly
                            value={currentUser.medicalCouncil || 'N/A'}
                            className="w-full p-2.5 rounded-xl bg-[#F3F4F6] border border-[#EAEAEA] text-[#777777] font-medium cursor-not-allowed outline-none"
                          />
                        </div>
                      </div>

                      <p className="text-[11px] text-[#777777] italic leading-tight">
                        Verified credentials cannot be edited directly. To update your medical registration, please contact admin support.
                      </p>
                    </div>
                  </div>

                  {/* Editable Fields Section (Professional Details) */}
                  <div className="space-y-3 pt-2">
                    <h3 className="text-xs font-bold text-[#333333] uppercase tracking-wider pb-1 border-b border-[#EAEAEA]">
                      Professional Details
                    </h3>

                    <div className="space-y-3 text-xs">
                      
                      <div>
                        <label className="block text-xs font-semibold text-[#333333] mb-1">
                          Hospital / Clinic Affiliation
                        </label>
                        <input
                          type="text"
                          value={editHospitalClinic}
                          onChange={(e) => setEditHospitalClinic(e.target.value)}
                          placeholder="Hospital or clinic name"
                          className="w-full p-3 rounded-xl border border-[#EAEAEA] text-[#333333] outline-none focus:border-[#333333] bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#333333] mb-1">
                            Years of Experience
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={editExperienceYears}
                            onChange={(e) => setEditExperienceYears(e.target.value)}
                            className="w-full p-3 rounded-xl border border-[#EAEAEA] text-[#333333] outline-none focus:border-[#333333] bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#333333] mb-1">
                            Specialization
                          </label>
                          <input
                            type="text"
                            value={editSpecialization}
                            onChange={(e) => setEditSpecialization(e.target.value)}
                            placeholder="e.g. Kayachikitsa"
                            className="w-full p-3 rounded-xl border border-[#EAEAEA] text-[#333333] outline-none focus:border-[#333333] bg-white"
                          />
                        </div>
                      </div>

                      {/* Phone Number with OTP re-verification trigger */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-semibold text-[#333333]">
                            Phone Number
                          </label>
                          {phoneChanged && !isPhoneOtpVerified && (
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                              OTP Re-verification Required
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="tel"
                            value={editPhone}
                            onChange={(e) => handlePhoneInputChange(e.target.value)}
                            className="flex-1 p-3 rounded-xl border border-[#EAEAEA] text-[#333333] outline-none focus:border-[#333333] bg-white"
                          />
                          {phoneChanged && !isPhoneOtpVerified && (
                            <button
                              type="button"
                              onClick={handleSendProfileOtp}
                              disabled={isSendingOtp}
                              className="px-3 py-2 bg-[#333333] text-white rounded-xl text-xs font-semibold cursor-pointer hover:bg-[#1A1A1A] transition"
                            >
                              {isSendingOtp ? 'Sending...' : 'Send OTP'}
                            </button>
                          )}
                        </div>

                        {/* OTP verification input box if sent */}
                        {phoneChanged && !isPhoneOtpVerified && otpSent && (
                          <div className="mt-2 p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-2">
                            <p className="text-[11px] text-[#555555]">{otpStatusMsg || 'Enter code sent to phone:'}</p>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={otpCode}
                                onChange={(e) => setOtpCode(e.target.value)}
                                placeholder="6-digit OTP code"
                                className="flex-1 p-2 rounded-lg border border-[#EAEAEA] text-xs font-mono outline-none"
                              />
                              <button
                                type="button"
                                onClick={handleVerifyProfileOtp}
                                disabled={isVerifyingOtp}
                                className="px-3 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-emerald-800 transition"
                              >
                                {isVerifyingOtp ? 'Verifying...' : 'Verify OTP'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Short Bio / Clinical Focus (max 200 words) */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-semibold text-[#333333]">
                            Short Bio / Clinical Focus
                          </label>
                          <span className={`text-[11px] ${bioWordCount > 200 ? 'text-red-600 font-bold' : 'text-[#777777]'}`}>
                            {bioWordCount}/200 words
                          </span>
                        </div>
                        <textarea
                          rows={4}
                          value={editBio}
                          onChange={(e) => setEditBio(e.target.value)}
                          placeholder="Describe your clinical practice, specializations, and area of expertise for peers..."
                          className="w-full p-3 rounded-xl border border-[#EAEAEA] text-[#333333] text-xs outline-none focus:border-[#333333] bg-white resize-none"
                        />
                      </div>

                    </div>
                  </div>

                  {/* Bottom Affixed Action Bar */}
                  <div className="pt-4 border-t border-[#EAEAEA] flex items-center justify-end gap-3 sticky bottom-0 bg-white">
                    <button
                      type="button"
                      onClick={() => setIsEditDrawerOpen(false)}
                      className="px-5 py-2.5 rounded-xl border border-[#EAEAEA] text-[#333333] hover:bg-[#F8F9FA] font-semibold text-xs transition cursor-pointer"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="px-6 py-2.5 rounded-xl bg-[#333333] hover:bg-[#1A1A1A] text-white font-bold text-xs transition flex items-center gap-2 cursor-pointer shadow-xs"
                    >
                      {isSavingProfile ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Saving Changes...</span>
                        </>
                      ) : (
                        <span>Save Changes</span>
                      )}
                    </button>
                  </div>

                </form>

              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* 4. CASE QUICK EDIT MODAL */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {editingCase && (
            <div 
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[4px]"
              style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 }}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white rounded-2xl border border-[#EAEAEA] max-w-xl w-full p-6 shadow-2xl space-y-5"
              >
                <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
                  <h3 className="text-base font-bold text-[#333333]">Edit Clinical Case Details</h3>
                  <button
                    onClick={() => setEditingCase(null)}
                    className="p-1 rounded-lg text-[#777777] hover:bg-[#F8F9FA] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-[#333333] mb-1">Case Title</label>
                    <input
                      type="text"
                      value={caseTitleInput}
                      onChange={(e) => setCaseTitleInput(e.target.value)}
                      className="w-full p-3 rounded-xl border border-[#EAEAEA] text-[#333333] outline-none focus:border-[#333333]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-[#333333] mb-1">Ayurvedic Disease Name</label>
                      <input
                        type="text"
                        value={diseaseAyurvedicInput}
                        onChange={(e) => setDiseaseAyurvedicInput(e.target.value)}
                        className="w-full p-3 rounded-xl border border-[#EAEAEA] text-[#333333] outline-none focus:border-[#333333]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-[#333333] mb-1">Modern Diagnosis</label>
                      <input
                        type="text"
                        value={diseaseModernInput}
                        onChange={(e) => setDiseaseModernInput(e.target.value)}
                        className="w-full p-3 rounded-xl border border-[#EAEAEA] text-[#333333] outline-none focus:border-[#333333]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#333333] mb-1">Disease Category</label>
                    <input
                      type="text"
                      value={categoryInput}
                      onChange={(e) => setCategoryInput(e.target.value)}
                      className="w-full p-3 rounded-xl border border-[#EAEAEA] text-[#333333] outline-none focus:border-[#333333]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#333333] mb-1">Private Clinical Notes</label>
                    <textarea
                      rows={3}
                      value={notesInput}
                      onChange={(e) => setNotesInput(e.target.value)}
                      className="w-full p-3 rounded-xl border border-[#EAEAEA] text-[#333333] outline-none focus:border-[#333333] resize-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#EAEAEA]">
                  <button
                    type="button"
                    onClick={() => setEditingCase(null)}
                    className="px-4 py-2 rounded-xl border border-[#EAEAEA] text-[#333333] text-xs font-semibold hover:bg-[#F8F9FA] transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCaseEdit}
                    disabled={isSavingCase}
                    className="px-5 py-2 rounded-xl bg-[#333333] text-white text-xs font-bold hover:bg-[#1A1A1A] transition flex items-center gap-2 cursor-pointer"
                  >
                    {isSavingCase ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : 'Save Changes'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* 5. DELETE CONFIRMATION MODAL */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {deletingCaseId && (
            <div 
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[4px]"
              style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 }}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white rounded-[12px] border border-[#EAEAEA] max-w-[400px] w-full p-6 shadow-2xl space-y-4 text-left"
              >
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[#333333]">
                    Delete Clinical Case?
                  </h3>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    Are you sure you want to permanently remove this case from the repository? This action cannot be undone.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setDeletingCaseId(null)}
                    disabled={isDeletingCase}
                    className="px-4 py-2 rounded-xl border border-[#EAEAEA] text-[#333333] hover:bg-[#F8F9FA] text-xs font-semibold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    disabled={isDeletingCase}
                    className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    {isDeletingCase ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <span>Confirm Delete</span>
                    )}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

    </div>
  );
};
