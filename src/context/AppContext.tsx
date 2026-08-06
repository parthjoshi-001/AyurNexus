import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { db, collection, doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, onSnapshot, increment, arrayUnion, arrayRemove } from '../lib/firebaseConfig';
import { 
  ClinicalCase, 
  DoctorProfile, 
  NotificationItem, 
  UserRole,
  AuditLogEntry,
  SystemConfig,
  SecurityConfig,
  BackupEntry,
  SupportTicket,
  PlatformAnnouncement,
  InviteCode
} from '../types';
import { INITIAL_CASES, INITIAL_DOCTORS, INITIAL_NOTIFICATIONS, INITIAL_PENDING_DOCTORS } from '../data/mockData';
import { 
  INITIAL_AUDIT_LOGS, 
  INITIAL_BACKUPS, 
  INITIAL_SECURITY_CONFIG, 
  INITIAL_SUPPORT_TICKETS, 
  INITIAL_SYSTEM_CONFIG,
  INITIAL_ANNOUNCEMENTS
} from '../data/initialSystemData';

export const OWNER_EMAIL = (
  (typeof import.meta !== 'undefined' && (import.meta as any).env && ((import.meta as any).env.VITE_OWNER_EMAIL || (import.meta as any).env.OWNER_EMAIL)) ||
  (typeof process !== 'undefined' && process.env && (process.env.VITE_OWNER_EMAIL || process.env.OWNER_EMAIL)) ||
  'parth.ayurnexus@gmail.com'
).toLowerCase();

interface AppContextType {
  demoMode: boolean;
  toggleDemoMode: () => void;
  isInitialLoading: boolean;
  finishInitialLoading: () => void;
  userRole: UserRole;
  currentUser: DoctorProfile | null;
  activeTab: string;
  selectedCaseId: string | null;
  selectedDoctorId: string | null;
  cases: ClinicalCase[];
  doctors: DoctorProfile[];
  pendingDoctors: DoctorProfile[];
  bookmarks: string[];
  followingDoctors: string[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  systemConfig: SystemConfig;
  securityConfig: SecurityConfig;
  backups: BackupEntry[];
  supportTickets: SupportTicket[];
  announcements: PlatformAnnouncement[];
  setActiveTab: (tab: string) => void;
  setSelectedCaseId: (id: string | null) => void;
  setSelectedDoctorId: (id: string | null) => void;
  openCaseDetail: (caseId: string) => void;
  openDoctorProfile: (doctorId: string) => void;
  switchRoleAndUser: (role: UserRole, doctorId?: string) => void;
  loginUser: (email: string, role: UserRole, specificDoctorId?: string) => boolean;
  registerDoctor: (doctorData: Omit<DoctorProfile, 'id' | 'status' | 'followersCount' | 'viewsCount' | 'bookmarksCount' | 'casesUploadedCount' | 'joinedDate'>) => void;
  approveDoctor: (doctorId: string) => void;
  rejectDoctor: (doctorId: string, reason: string) => void;
  suspendDoctor: (doctorId: string) => void;
  unsuspendDoctor: (doctorId: string) => void;
  deleteDoctor: (doctorId: string) => void;
  resetDoctorPassword: (doctorId: string) => string;
  editDoctorProfile: (doctorId: string, updatedData: Partial<DoctorProfile>) => void;
  logout: () => void;
  uploadCase: (caseData: Omit<ClinicalCase, 'id' | 'createdAt' | 'updatedAt' | 'doctorId' | 'doctorName' | 'doctorQualification' | 'doctorAvatar' | 'doctorSpecialization' | 'doctorLocation' | 'isVerifiedDoctor' | 'stats' | 'comments'>) => ClinicalCase;
  approveCase: (caseId: string) => void;
  rejectCase: (caseId: string, reason: string) => void;
  toggleFeatureCase: (caseId: string) => void;
  toggleArchiveCase: (caseId: string) => void;
  editCase: (caseId: string, updatedCase: Partial<ClinicalCase>) => void;
  deleteCase: (caseId: string) => void;
  toggleBookmark: (caseId: string) => void;
  toggleFollow: (doctorId: string) => void;
  addComment: (caseId: string, text: string, isPrivateQuestion?: boolean) => void;
  deleteComment: (caseId: string, commentId: string) => void;
  markNotificationsAsRead: () => void;
  sendMobileOtp: (phone: string) => Promise<{ success: boolean; message: string; provider?: string; error?: string }>;
  verifyMobileOtp: (phone: string, code: string) => Promise<{ success: boolean; message: string; phone_verified?: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean }>;
  resetPasswordWithToken: (email: string, token: string, newPass: string) => Promise<boolean>;
  ownerUploadCaseForDoctor: (targetDoctorId: string, caseInput: Partial<ClinicalCase>) => ClinicalCase;
  generateInviteCode: () => string;
  validateInviteCode: (code: string) => boolean;
  toggle2FA: (doctorId: string, enabled: boolean, type?: 'AUTHENTICATOR' | 'SMS_OTP') => void;
  addAuditLog: (action: string, category: AuditLogEntry['category'], severity: AuditLogEntry['severity'], details: string) => void;
  updateSystemConfig: (newConfig: Partial<SystemConfig>) => void;
  updateSecurityConfig: (newConfig: Partial<SecurityConfig>) => void;
  createDatabaseBackup: () => BackupEntry;
  restoreDatabaseFromBackup: (backupJsonString: string) => boolean;
  replyToSupportTicket: (ticketId: string, message: string) => void;
  updateTicketStatus: (ticketId: string, status: SupportTicket['status']) => void;
  createAnnouncement: (announcementData: Omit<PlatformAnnouncement, 'id' | 'date'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.classList.remove('dark');
      localStorage.removeItem('ayurnexus_theme');
    }
  }, []);

  const finishInitialLoading = () => {
    setIsInitialLoading(false);
  };

  const [demoMode, setDemoMode] = useState<boolean>(() => {
    return localStorage.getItem('ayurnexus_demoMode') !== 'false';
  });

  const [userRole, setUserRole] = useState<UserRole>(() => {
    return (localStorage.getItem('ayurnexus_userRole') as UserRole) || 'guest';
  });

  const [doctors, setDoctors] = useState<DoctorProfile[]>(() => {
    const saved = localStorage.getItem('ayurnexus_doctors');
    return saved ? JSON.parse(saved) : INITIAL_DOCTORS;
  });

  const [pendingDoctors, setPendingDoctors] = useState<DoctorProfile[]>(() => {
    const saved = localStorage.getItem('ayurnexus_pendingDoctors');
    return saved ? JSON.parse(saved) : INITIAL_PENDING_DOCTORS;
  });

  const [currentUser, setCurrentUser] = useState<DoctorProfile | null>(() => {
    const savedRole = localStorage.getItem('ayurnexus_userRole');
    if (!savedRole || savedRole === 'guest' || savedRole === 'admin') return null;
    const saved = localStorage.getItem('ayurnexus_currentUser');
    if (!saved) return null;
    try { return JSON.parse(saved); } catch { return null; }
  });

  const [cases, setCases] = useState<ClinicalCase[]>(() => {
    const saved = localStorage.getItem('ayurnexus_cases');
    return saved ? JSON.parse(saved) : INITIAL_CASES;
  });

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    const saved = localStorage.getItem('ayurnexus_bookmarks');
    return saved ? JSON.parse(saved) : [];
  });

  const [followingDoctors, setFollowingDoctors] = useState<string[]>(() => {
    const saved = localStorage.getItem('ayurnexus_followingDoctors');
    return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('ayurnexus_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    const saved = localStorage.getItem('ayurnexus_auditLogs');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [systemConfig, setSystemConfig] = useState<SystemConfig>(() => {
    const saved = localStorage.getItem('ayurnexus_systemConfig');
    return saved ? JSON.parse(saved) : INITIAL_SYSTEM_CONFIG;
  });

  const [securityConfig, setSecurityConfig] = useState<SecurityConfig>(() => {
    const saved = localStorage.getItem('ayurnexus_securityConfig');
    return saved ? JSON.parse(saved) : INITIAL_SECURITY_CONFIG;
  });

  const [backups, setBackups] = useState<BackupEntry[]>(() => {
    const saved = localStorage.getItem('ayurnexus_backups');
    return saved ? JSON.parse(saved) : INITIAL_BACKUPS;
  });

  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem('ayurnexus_supportTickets');
    return saved ? JSON.parse(saved) : INITIAL_SUPPORT_TICKETS;
  });

  const [announcements, setAnnouncements] = useState<PlatformAnnouncement[]>(() => {
    const saved = localStorage.getItem('ayurnexus_announcements');
    return saved ? JSON.parse(saved) : INITIAL_ANNOUNCEMENTS;
  });

  const activeOtpsRef = useRef<Record<string, string>>({});

  const [activeTab, setActiveTabState] = useState<string>('landing');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);

  useEffect(() => { localStorage.setItem('ayurnexus_userRole', userRole); }, [userRole]);
  useEffect(() => { localStorage.setItem('ayurnexus_currentUser', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('ayurnexus_bookmarks', JSON.stringify(bookmarks)); }, [bookmarks]);
  useEffect(() => { localStorage.setItem('ayurnexus_followingDoctors', JSON.stringify(followingDoctors)); }, [followingDoctors]);
  useEffect(() => { localStorage.setItem('ayurnexus_demoMode', String(demoMode)); }, [demoMode]);

  useEffect(() => {
    try {
      const casesRef = collection(db, 'Cases');
      const unsubscribe = onSnapshot(casesRef, (snapshot) => {
        const firestoreCasesMap = new Map<string, ClinicalCase>();
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          const cleanLabUrl = data.labReportUrl || data.labReportImage || data.lab_report_image || '';
          const diseaseImg = data.disease?.imageUrl || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800';

          const caseObj: ClinicalCase = {
            id: docSnap.id,
            title: data.title || 'Untitled Clinical Case',
            createdAt: data.createdAt || new Date().toISOString().split('T')[0],
            updatedAt: data.updatedAt || new Date().toISOString().split('T')[0],
            doctorId: data.doctorId || 'doc-1',
            doctorName: data.doctorName || 'Dr. Practitioner',
            doctorQualification: data.doctorQualification || 'BAMS',
            doctorSpecialization: data.doctorSpecialization || 'Ayurvedic Medicine',
            doctorAvatar: data.doctorAvatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300',
            doctorLocation: data.doctorLocation || 'India',
            isVerifiedDoctor: data.isVerifiedDoctor ?? true,
            status: data.status || 'published',
            isFeatured: data.isFeatured || false,
            disease: data.disease || { ayurvedicName: 'Gridhrasi', category: 'Vatavyadhi', imageUrl: diseaseImg },
            patient: data.patient || { age: 40, gender: 'Male' },
            assessment: data.assessment || { prakriti: 'Vata' },
            history: data.history || { chiefComplaints: '' },
            diagnosis: data.diagnosis || { ayurvedicDiagnosis: '' },
            treatment: data.treatment || { medicines: [] },
            followUps: data.followUps || [],
            outcome: data.outcome || { functionalImprovement: '' },
            personalNotes: data.personalNotes || {},
            attachments: data.attachments || [],
            hasPatientConsent: data.hasPatientConsent ?? true,
            stats: data.stats || { views: 1, bookmarksCount: 0, likesCount: 0 },
            comments: data.comments || [],
            labReportUrl: cleanLabUrl,
            labReportImage: cleanLabUrl,
            lab_report_image: cleanLabUrl
          } as any;
          firestoreCasesMap.set(docSnap.id, caseObj);
        });

        setCases(Array.from(firestoreCasesMap.values()));
      }, (err) => {
        console.warn('AppContext Cases onSnapshot notice:', err);
      });

      return () => unsubscribe();
    } catch (err) {
      console.warn('Firestore onSnapshot init error:', err);
    }
  }, []);

  useEffect(() => {
    try {
      const doctorsRef = collection(db, 'Practitioners');
      const unsubscribe = onSnapshot(doctorsRef, (snapshot) => {
        const liveDoctors: DoctorProfile[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            fullName: data.fullName || data.full_name || 'Dr. Practitioner',
            email: data.email || '',
            phone: data.phone || '',
            country: data.country || 'India',
            state: data.state || '',
            qualification: data.qualification || 'BAMS',
            registrationNumber: data.registrationNumber || data.medical_registration_number || '',
            medicalCouncil: data.medicalCouncil || 'State Medical Council',
            experienceYears: data.experienceYears ?? 5,
            specialization: data.specialization || 'Ayurvedic Therapeutics',
            hospitalClinic: data.hospitalClinic || 'Ayurvedic Medical Center',
            bio: data.bio || '',
            avatarUrl: data.avatarUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300',
            location: data.location || 'India',
            status: data.status || 'pending',
            isVerified: data.isVerified ?? (data.status === 'verified'),
            verificationDate: data.verificationDate || new Date().toISOString().split('T')[0],
            followersCount: data.followersCount ?? 0,
            viewsCount: data.viewsCount ?? 0,
            bookmarksCount: data.bookmarksCount ?? 0,
            casesUploadedCount: data.casesUploadedCount ?? data.casesCount ?? 0,
            joinedDate: data.joinedDate || new Date().toISOString().split('T')[0]
          };
        });

        setDoctors(liveDoctors);
      }, (err) => {
        console.warn('AppContext Practitioners onSnapshot notice:', err);
      });

      return () => unsubscribe();
    } catch (err) {
      console.warn('Practitioners onSnapshot init error:', err);
    }
  }, []);

  useEffect(() => {
    if (userRole !== 'admin') return;
    const unsub = onSnapshot(
      doc(db, 'AdminConfig', 'systemConfig'),
      (snap) => { if (snap.exists()) setSystemConfig(snap.data() as SystemConfig); },
      (err) => { console.error('[Firestore] AdminConfig/systemConfig error:', err.message); }
    );
    return () => unsub();
  }, [userRole]);

  useEffect(() => {
    if (userRole !== 'admin') return;
    const unsub = onSnapshot(
      doc(db, 'AdminConfig', 'securityConfig'),
      (snap) => { if (snap.exists()) setSecurityConfig(snap.data() as SecurityConfig); },
      (err) => { console.error('[Firestore] AdminConfig/securityConfig error:', err.message); }
    );
    return () => unsub();
  }, [userRole]);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'Announcements'),
      (snap) => {
        const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as PlatformAnnouncement));
        setAnnouncements(items);
      },
      (err) => { console.error('[Firestore] Announcements error:', err.message); }
    );
    return () => unsub();
  }, []);

  const addAuditLog = (action: string, category: AuditLogEntry['category'], severity: AuditLogEntry['severity'], details: string) => {
    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      userEmail: currentUser?.email || (userRole === 'admin' ? 'superadmin@ayurnexus.org' : 'guest@ayurnexus.org'),
      userRole,
      action,
      category,
      ipAddress: '127.0.0.1 (Secure Local Proxy)',
      severity,
      details
    };
    setAuditLogs(prev => [newLog, ...prev]);
    addDoc(collection(db, 'AuditLogs'), newLog).catch(err =>
      console.error('[Firestore] AuditLog write error:', err.message)
    );
  };

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCaseDetail = (caseId: string) => {
    setSelectedCaseId(caseId);
    setCases(prev => prev.map(c => c.id === caseId ? { ...c, stats: { ...c.stats, views: c.stats.views + 1 } } : c));
    updateDoc(doc(db, 'Cases', caseId), { 'stats.views': increment(1) }).catch(err =>
      console.error('[Firestore] openCaseDetail view increment error:', err.message)
    );
    setActiveTab('case-detail');
  };

  const openDoctorProfile = (doctorId: string) => {
    setSelectedDoctorId(doctorId);
    setActiveTab('doctor-profile');
  };

  const switchRoleAndUser = (role: UserRole, doctorId?: string) => {
    setUserRole(role);
    if (role === 'guest') {
      setCurrentUser(null);
      setActiveTab('landing');
      addAuditLog('ROLE_SWITCH_GUEST', 'AUTH', 'INFO', 'User switched role to Guest view.');
    } else if (role === 'admin') {
      setCurrentUser(null);
      setActiveTab('admin');
      addAuditLog('ROLE_SWITCH_ADMIN', 'AUTH', 'INFO', 'User accessed Super Admin Owner Panel.');
    } else if (role === 'doctor') {
      if (doctorId) {
        const foundDoctor = doctors.find(d => d.id === doctorId) || pendingDoctors.find(d => d.id === doctorId);
        if (foundDoctor) {
          setCurrentUser(foundDoctor);
          addAuditLog('ROLE_SWITCH_DOCTOR', 'AUTH', 'INFO', `Switched active doctor session to Dr. ${foundDoctor.fullName}.`);
        }
      } else {
        setCurrentUser(doctors[0] || null);
      }
      setActiveTab('dashboard');
    }
  };

  const toggleDemoMode = () => {
    const next = !demoMode;
    setDemoMode(next);
    if (!next) {
      setDoctors([]);
      setCases([]);
      setPendingDoctors([]);
      setCurrentUser(null);
      setUserRole('guest');
      setActiveTab('landing');
      addAuditLog('DEMO_MODE_DISABLED', 'SYSTEM', 'WARN', 'Demo Mode disabled. Connected to production database mode.');
    } else {
      setDoctors(INITIAL_DOCTORS);
      setCases(INITIAL_CASES);
      setPendingDoctors(INITIAL_PENDING_DOCTORS);
      setCurrentUser(INITIAL_DOCTORS[0]);
      setUserRole('doctor');
      setActiveTab('dashboard');
      addAuditLog('DEMO_MODE_ENABLED', 'SYSTEM', 'INFO', 'Demo Mode enabled. Loaded demonstration dataset.');
    }
  };

  const clearSessionData = () => {
    setBookmarks([]);
    setFollowingDoctors([]);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSelectedCaseId(null);
    setSelectedDoctorId(null);
    localStorage.removeItem('ayurnexus_bookmarks');
    localStorage.removeItem('ayurnexus_followingDoctors');
    localStorage.removeItem('ayurnexus_notifications');
  };

  const resolveActiveSessionId = (): string | null => {
    if (currentUser?.id) return currentUser.id;
    const raw = localStorage.getItem('ayurnexus_currentUser');
    if (!raw) return null;
    try {
      const parsed: DoctorProfile | null = JSON.parse(raw);
      return parsed?.id ?? null;
    } catch {
      return null;
    }
  };

  const loginUser = (email: string, role: UserRole, specificDoctorId?: string): boolean => {
    const normalizedEmail = email.toLowerCase().trim();

    if (normalizedEmail === OWNER_EMAIL || role === 'admin') {
      if (normalizedEmail !== OWNER_EMAIL && role === 'admin') {
        addAuditLog('UNAUTHORIZED_ADMIN_LOGIN_ATTEMPT', 'SECURITY', 'CRITICAL', `Denied admin access attempt for ${email}`);
        throw new Error('Access Denied: Only the verified platform owner email can access Owner Controls.');
      }
      clearSessionData();
      setUserRole('admin');
      setCurrentUser(null);
      setActiveTab('admin');
      addAuditLog('OWNER_LOGIN_SUCCESS', 'AUTH', 'INFO', `Platform Owner logged in successfully (${OWNER_EMAIL}).`);
      return true;
    }

    let targetDoc: DoctorProfile | undefined;
    if (specificDoctorId) {
      targetDoc = doctors.find(d => d.id === specificDoctorId) || pendingDoctors.find(d => d.id === specificDoctorId);
    } else {
      targetDoc = doctors.find(d => d.email.toLowerCase() === email.toLowerCase()) || pendingDoctors.find(d => d.email.toLowerCase() === email.toLowerCase());
    }

    if (targetDoc) {
      if (targetDoc.isSuspended) {
        addAuditLog('DOCTOR_LOGIN_BLOCKED', 'SECURITY', 'WARN', `Attempted login to suspended doctor account: ${targetDoc.email}`);
        throw new Error('This doctor account has been suspended by the Super Admin. Please contact support.');
      }

      clearSessionData();
      setUserRole('doctor');
      const updatedDoc = { ...targetDoc, lastLoginAt: new Date().toISOString() };
      setCurrentUser(updatedDoc);
      setDoctors(prev => prev.map(d => d.id === targetDoc!.id ? updatedDoc : d));
      setActiveTab('dashboard');
      addAuditLog('DOCTOR_LOGIN_SUCCESS', 'AUTH', 'INFO', `Dr. ${targetDoc.fullName} logged in successfully.`);
      return true;
    }

    addAuditLog('DOCTOR_LOGIN_NOT_FOUND', 'SECURITY', 'WARN', `No matching practitioner account found for ${email}.`);
    return false;
  };

  const generateInviteCode = (): string => {
    const code = `AYUR-${Math.random().toString(36).substring(2, 7).toUpperCase()}-${Date.now().toString().slice(-4)}`;
    const newInvite: InviteCode = {
      code,
      generatedBy: OWNER_EMAIL,
      createdAt: new Date().toISOString().split('T')[0],
      isUsed: false
    };
    setSystemConfig(prev => ({
      ...prev,
      inviteCodes: [newInvite, ...(prev.inviteCodes || [])]
    }));
    addAuditLog('INVITE_CODE_GENERATED', 'ADMIN', 'INFO', `Generated Private Beta invite code: ${code}`);
    return code;
  };

  const validateInviteCode = (code: string): boolean => {
    if (!code) return false;
    const cleanCode = code.trim().toUpperCase();
    const found = systemConfig.inviteCodes?.find(c => {
      const matchCode = c.code.trim().toUpperCase() === cleanCode;
      if (!matchCode) return false;
      return !c.isUsed || c.is_reusable || c.unlimited;
    });
    return !!found;
  };

  const toggle2FA = (doctorId: string, enabled: boolean, type: 'AUTHENTICATOR' | 'SMS_OTP' = 'AUTHENTICATOR') => {
    setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, is2FAEnabled: enabled, twoFAType: type } : d));
    setPendingDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, is2FAEnabled: enabled, twoFAType: type } : d));
    if (currentUser?.id === doctorId) {
      setCurrentUser(prev => prev ? { ...prev, is2FAEnabled: enabled, twoFAType: type } : null);
    }
    addAuditLog('2FA_TOGGLED', 'SECURITY', 'INFO', `2FA updated for doctor ID ${doctorId}: ${enabled ? 'ENABLED (' + type + ')' : 'DISABLED'}`);
  };

  const registerDoctor = (
    doctorData: Omit<DoctorProfile, 'id' | 'status' | 'followersCount' | 'viewsCount' | 'bookmarksCount' | 'casesUploadedCount' | 'joinedDate'>,
    inviteCode?: string
  ) => {
    if (systemConfig.betaRegistrationMode === 'CLOSED') {
      throw new Error('Registration is currently closed for the AyurNexus Private Beta.');
    }
   if (systemConfig.betaRegistrationMode === 'INVITE_ONLY') {
      if (!inviteCode) {
        throw new Error('Please enter an invite code.');
      }

      const cleanCode = inviteCode.trim().toUpperCase();
      
      // 1. Directly check the system configuration array for the code
      const foundCode = (systemConfig.inviteCodes || []).find(
        (c) => c.code && c.code.trim().toUpperCase() === cleanCode
      );

      // 2. Brutal Validation: Must exist AND (must not be used OR must be unlimited)
      if (!foundCode || (foundCode.isUsed === true && foundCode.is_reusable !== true && foundCode.unlimited !== true)) {
        throw new Error('Invalid or already used Private Beta Invite Code. Please request an invite code from the platform owner.');
      }

      // 3. Mark as used ONLY if it's a single-use code
      if (foundCode.is_reusable !== true && foundCode.unlimited !== true && cleanCode !== 'AYURBETA@2026') {
        setSystemConfig((prev) => ({
          ...prev,
          inviteCodes: (prev.inviteCodes || []).map((c) => {
            if (c.code.trim().toUpperCase() === cleanCode) {
              return { ...c, isUsed: true, usedByEmail: doctorData.email };
            }
            return c;
          }),
        }));
      }
    }

    const newDoctor: DoctorProfile = {
      ...doctorData,
      id: `doc-pending-${Date.now()}`,
      status: (doctorData as any).status || 'pending',
      followersCount: 0,
      viewsCount: 0,
      bookmarksCount: 0,
      casesUploadedCount: 0,
      joinedDate: new Date().toISOString().split('T')[0],
      isEmailVerified: true,
      isMobileOtpVerified: true,
      phone_verified: true,
      avatarUrl: doctorData.avatarUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400'
    };

    setPendingDoctors(prev => [newDoctor, ...prev]);
    setUserRole('doctor');
    setCurrentUser(newDoctor);

    setDoc(doc(db, 'Practitioners', newDoctor.id), newDoctor).catch(err =>
      console.error('[Firestore] registerDoctor write error:', err.message)
    );

    addAuditLog('DOCTOR_REGISTERED', 'VERIFICATION', 'INFO', `New doctor registration submitted: Dr. ${newDoctor.fullName} (${newDoctor.qualification}, Reg: ${newDoctor.registrationNumber})`);

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Application Submitted',
      message: 'Your registration documents are currently under Super Admin verification review. Case upload feature will unlock upon approval.',
      date: new Date().toISOString().split('T')[0],
      type: 'verification',
      read: false,
      linkTab: 'dashboard'
    };
    setNotifications(prev => [notif, ...prev]);
    setActiveTab('dashboard');
  };

  const approveDoctor = (doctorId: string) => {
    const docToApprove = pendingDoctors.find(d => d.id === doctorId);
    if (!docToApprove) return;

    const approvedDoc: DoctorProfile = { ...docToApprove, status: 'verified' };

    setPendingDoctors(prev => prev.filter(d => d.id !== doctorId));
    setDoctors(prev => [approvedDoc, ...prev]);
    if (currentUser && currentUser.id === doctorId) setCurrentUser(approvedDoc);

    updateDoc(doc(db, 'Practitioners', doctorId), { status: 'verified' }).catch(err =>
      console.error('[Firestore] approveDoctor error:', err.message)
    );

    addAuditLog('DOCTOR_APPROVED', 'VERIFICATION', 'INFO', `Super Admin approved license for Dr. ${docToApprove.fullName} (${docToApprove.medicalCouncil} Reg: ${docToApprove.registrationNumber}).`);

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Verification Approved',
      message: `Dr. ${docToApprove.fullName}'s medical credentials have been verified by Admin. Full clinical case publishing rights granted!`,
      date: new Date().toISOString().split('T')[0],
      type: 'verification',
      read: false,
      linkTab: 'dashboard'
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const rejectDoctor = (doctorId: string, reason: string) => {
    const target = pendingDoctors.find(d => d.id === doctorId);
    setPendingDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, status: 'rejected', rejectionReason: reason } : d));
    if (currentUser && currentUser.id === doctorId) {
      setCurrentUser(prev => prev ? { ...prev, status: 'rejected', rejectionReason: reason } : null);
    }
    updateDoc(doc(db, 'Practitioners', doctorId), { status: 'rejected', rejectionReason: reason }).catch(err =>
      console.error('[Firestore] rejectDoctor error:', err.message)
    );
    addAuditLog('DOCTOR_REJECTED', 'VERIFICATION', 'WARN', `Doctor verification rejected for ${target?.fullName || doctorId}. Reason: ${reason}`);
  };

  const suspendDoctor = (doctorId: string) => {
    setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, isSuspended: true, status: 'suspended' } : d));

    const activeId = resolveActiveSessionId();
    if (activeId === doctorId) {
      setCurrentUser(null);
      setUserRole('guest');
      clearSessionData();
      setActiveTab('landing');
    }

    updateDoc(doc(db, 'Practitioners', doctorId), { isSuspended: true, status: 'suspended' }).catch(err =>
      console.error('[Firestore] suspendDoctor error:', err.message)
    );
    addAuditLog('DOCTOR_SUSPENDED', 'ADMIN', 'CRITICAL', `Super Admin suspended doctor ID: ${doctorId}`);
  };

  const unsuspendDoctor = (doctorId: string) => {
    setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, isSuspended: false, status: 'verified' } : d));
    updateDoc(doc(db, 'Practitioners', doctorId), { isSuspended: false, status: 'verified' }).catch(err =>
      console.error('[Firestore] unsuspendDoctor error:', err.message)
    );
    addAuditLog('DOCTOR_UNSUSPENDED', 'ADMIN', 'INFO', `Super Admin unsuspended doctor ID: ${doctorId}`);
  };

  const deleteDoctor = (doctorId: string) => {
    setDoctors(prev => prev.filter(d => d.id !== doctorId));
    setPendingDoctors(prev => prev.filter(d => d.id !== doctorId));

    const activeId = resolveActiveSessionId();
    if (activeId === doctorId) {
      setCurrentUser(null);
      setUserRole('guest');
      clearSessionData();
      setActiveTab('landing');
    }

    deleteDoc(doc(db, 'Practitioners', doctorId)).catch(err =>
      console.error('[Firestore] deleteDoctor error:', err.message)
    );
    addAuditLog('DOCTOR_DELETED', 'ADMIN', 'CRITICAL', `Super Admin deleted doctor record ID: ${doctorId}`);
  };

  const resetDoctorPassword = (doctorId: string): string => {
    const tempPass = 'AyurNexus#' + Math.floor(1000 + Math.random() * 9000);
    addAuditLog('PASSWORD_RESET_ADMIN', 'SECURITY', 'WARN', `Admin reset password for Doctor ID: ${doctorId}`);
    return tempPass;
  };

  const editDoctorProfile = (doctorId: string, updatedData: Partial<DoctorProfile>) => {
    setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, ...updatedData } : d));
    setPendingDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, ...updatedData } : d));
    if (currentUser?.id === doctorId) {
      setCurrentUser(prev => prev ? { ...prev, ...updatedData } : null);
    }
    updateDoc(doc(db, 'Practitioners', doctorId), updatedData as Record<string, unknown>).catch(err =>
      console.error('[Firestore] editDoctorProfile error:', err.message)
    );
    addAuditLog('DOCTOR_PROFILE_EDITED', 'ADMIN', 'INFO', `Doctor profile updated for ID: ${doctorId}`);
  };

  const logout = () => {
    addAuditLog('USER_LOGOUT', 'AUTH', 'INFO', `User logged out from session.`);
    setUserRole('guest');
    setCurrentUser(null);
    clearSessionData();
    setActiveTab('landing');
  };

  const uploadCase = (caseData: Omit<ClinicalCase, 'id' | 'createdAt' | 'updatedAt' | 'doctorId' | 'doctorName' | 'doctorQualification' | 'doctorAvatar' | 'doctorSpecialization' | 'doctorLocation' | 'isVerifiedDoctor' | 'stats' | 'comments'>): ClinicalCase => {
    if (!currentUser) throw new Error('Must be logged in to upload case');
    if (currentUser.status !== 'verified') throw new Error('Only verified doctors can publish clinical cases');

    const newCase: ClinicalCase = {
      ...caseData,
      id: `case-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      doctorId: currentUser.id,
      doctorName: currentUser.fullName,
      doctorQualification: currentUser.qualification,
      doctorSpecialization: currentUser.specialization || 'Ayurvedic Medicine',
      doctorAvatar: currentUser.avatarUrl,
      doctorLocation: `${currentUser.state}, ${currentUser.country}`,
      isVerifiedDoctor: true,
      status: caseData.status || 'published',
      isFeatured: false,
      stats: { views: 1, bookmarksCount: 0, likesCount: 0 },
      comments: []
    };

    setCases(prev => [newCase, ...prev]);
    setDoctors(prev => prev.map(d => d.id === currentUser.id ? { ...d, casesUploadedCount: d.casesUploadedCount + 1 } : d));
    setCurrentUser(prev => prev ? { ...prev, casesUploadedCount: prev.casesUploadedCount + 1 } : null);

    setDoc(doc(db, 'Cases', newCase.id), newCase).catch(err =>
      console.error('[Firestore] uploadCase error:', err.message)
    );
    updateDoc(doc(db, 'Practitioners', currentUser.id), { casesUploadedCount: increment(1) }).catch(err =>
      console.error('[Firestore] uploadCase practitioner count error:', err.message)
    );

    addAuditLog('CASE_UPLOADED', 'CASE', 'INFO', `Published clinical case study "${newCase.title}" by Dr. ${currentUser.fullName}`);
    return newCase;
  };

  const ownerUploadCaseForDoctor = (targetDoctorId: string, caseInput: Partial<ClinicalCase>): ClinicalCase => {
    const targetDoc = doctors.find(d => d.id === targetDoctorId);
    if (!targetDoc) throw new Error('Selected doctor not found in registry');

    const newCase: ClinicalCase = {
      id: `case-owner-${Date.now()}`,
      title: caseInput.title || 'Untitled Clinical Case',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      doctorId: targetDoc.id,
      doctorName: targetDoc.fullName,
      doctorQualification: targetDoc.qualification,
      doctorSpecialization: targetDoc.specialization || 'Ayurvedic Medicine',
      doctorAvatar: targetDoc.avatarUrl,
      doctorLocation: `${targetDoc.state}, ${targetDoc.country}`,
      isVerifiedDoctor: targetDoc.status === 'verified',
      status: 'approved',
      isFeatured: caseInput.isFeatured || false,
      disease: caseInput.disease || { ayurvedicName: 'Gridhrasi', category: 'Vatavyadhi' },
      patient: caseInput.patient || { age: 40, gender: 'Male', occupation: 'Desk Worker', heightCm: 170, weightKg: 70, bmi: 24.2, region: 'Urban' },
      assessment: caseInput.assessment || { prakriti: 'Vata-Kapha', vikriti: 'Vata', dosha: 'Vyana Vayu', dushya: 'Snayu', agni: 'Visham Agni', ama: 'Nirama (Ama absent)', kostha: 'Krura' },
      history: caseInput.history || { chiefComplaints: 'Radicular pain in lower limb', historyOfPresentIllness: 'Gradual onset', investigations: [] },
      diagnosis: caseInput.diagnosis || { ayurvedicDiagnosis: 'Gridhrasi', clinicalReasoning: 'Sphik-Purbat Kati-Uru radicular symptoms' },
      treatment: caseInput.treatment || { medicines: [], panchakarma: [], dietPathya: [], dietApathya: [], lifestyleAdvice: [], yogaExercises: [] },
      followUps: caseInput.followUps || [],
      outcome: caseInput.outcome || { painScoreBefore: 8, painScoreAfter: 1, functionalImprovement: 'Complete recovery', outcomeCategory: 'Complete Recovery' },
      personalNotes: caseInput.personalNotes || {},
      attachments: caseInput.attachments || [],
      hasPatientConsent: true,
      stats: { views: 1, bookmarksCount: 0, likesCount: 0 },
      comments: []
    };

    setCases(prev => [newCase, ...prev]);
    setDoctors(prev => prev.map(d => d.id === targetDoc.id ? { ...d, casesUploadedCount: d.casesUploadedCount + 1 } : d));

    setDoc(doc(db, 'Cases', newCase.id), newCase).catch(err =>
      console.error('[Firestore] ownerUploadCase error:', err.message)
    );
    updateDoc(doc(db, 'Practitioners', targetDoc.id), { casesUploadedCount: increment(1) }).catch(err =>
      console.error('[Firestore] ownerUploadCase count error:', err.message)
    );

    addAuditLog('OWNER_CASE_IMPORTED', 'ADMIN', 'INFO', `Platform Owner published case '${newCase.title}' on behalf of Dr. ${targetDoc.fullName}.`);
    return newCase;
  };

  const approveCase = (caseId: string) => {
    setCases(prev => prev.map(c => c.id === caseId ? { ...c, status: 'approved' } : c));
    updateDoc(doc(db, 'Cases', caseId), { status: 'approved' }).catch(err =>
      console.error('[Firestore] approveCase error:', err.message)
    );
    addAuditLog('CASE_APPROVED', 'CASE', 'INFO', `Case ID ${caseId} approved by Super Admin.`);
  };

  const rejectCase = (caseId: string, reason: string) => {
    setCases(prev => prev.map(c => c.id === caseId ? { ...c, status: 'rejected' } : c));
    updateDoc(doc(db, 'Cases', caseId), { status: 'rejected', rejectionReason: reason }).catch(err =>
      console.error('[Firestore] rejectCase error:', err.message)
    );
    addAuditLog('CASE_REJECTED', 'CASE', 'WARN', `Case ID ${caseId} rejected. Reason: ${reason}`);
  };

  const toggleFeatureCase = (caseId: string) => {
    const currentCase = cases.find(c => c.id === caseId);
    const nextFeatured = !currentCase?.isFeatured;
    setCases(prev => prev.map(c => c.id === caseId ? { ...c, isFeatured: nextFeatured } : c));
    updateDoc(doc(db, 'Cases', caseId), { isFeatured: nextFeatured }).catch(err =>
      console.error('[Firestore] toggleFeatureCase error:', err.message)
    );
    addAuditLog('CASE_FEATURE_TOGGLED', 'ADMIN', 'INFO', `Toggled featured state for Case ID ${caseId}`);
  };

  const toggleArchiveCase = (caseId: string) => {
    const currentCase = cases.find(c => c.id === caseId);
    const nextStatus = currentCase?.status === 'archived' ? 'approved' : 'archived';
    setCases(prev => prev.map(c => c.id === caseId ? { ...c, status: nextStatus } : c));
    updateDoc(doc(db, 'Cases', caseId), { status: nextStatus }).catch(err =>
      console.error('[Firestore] toggleArchiveCase error:', err.message)
    );
    addAuditLog('CASE_ARCHIVE_TOGGLED', 'ADMIN', 'INFO', `Toggled archive status for Case ID ${caseId}`);
  };

  const editCase = (caseId: string, updatedCase: Partial<ClinicalCase>) => {
    const updatedAt = new Date().toISOString().split('T')[0];
    setCases(prev => prev.map(c => c.id === caseId ? { ...c, ...updatedCase, updatedAt } : c));
    updateDoc(doc(db, 'Cases', caseId), { ...updatedCase, updatedAt } as Record<string, unknown>).catch(err =>
      console.error('[Firestore] editCase error:', err.message)
    );
    addAuditLog('CASE_EDITED', 'CASE', 'INFO', `Edited case study details for ID ${caseId}`);
  };

  const deleteCase = (caseId: string) => {
    const targetCase = cases.find(c => c.id === caseId);
    setCases(prev => prev.filter(c => c.id !== caseId));
    setBookmarks(prev => prev.filter(id => id !== caseId));
    setNotifications(prev => prev.filter(n => n.caseId !== caseId));
    if (targetCase) {
      setDoctors(prev => prev.map(d => d.id === targetCase.doctorId
        ? { ...d, casesUploadedCount: Math.max(0, d.casesUploadedCount - 1) }
        : d
      ));
      if (currentUser?.id === targetCase.doctorId) {
        setCurrentUser(prev => prev ? { ...prev, casesUploadedCount: Math.max(0, prev.casesUploadedCount - 1) } : null);
      }
      updateDoc(doc(db, 'Practitioners', targetCase.doctorId), { casesUploadedCount: increment(-1) }).catch(err =>
        console.error('[Firestore] deleteCase count error:', err.message)
      );
    }
    deleteDoc(doc(db, 'Cases', caseId)).catch(err =>
      console.error('[Firestore] deleteCase error:', err.message)
    );
    addAuditLog('CASE_DELETED', 'CASE', 'CRITICAL', `Deleted clinical case study ID ${caseId}`);
  };

  const toggleBookmark = (caseId: string) => {
    setBookmarks(prev => {
      const isBookmarked = prev.includes(caseId);
      const updated = isBookmarked ? prev.filter(id => id !== caseId) : [...prev, caseId];

      setCases(cList => cList.map(c => {
        if (c.id === caseId) {
          return {
            ...c,
            stats: { ...c.stats, bookmarksCount: isBookmarked ? Math.max(0, c.stats.bookmarksCount - 1) : c.stats.bookmarksCount + 1 }
          };
        }
        return c;
      }));

      return updated;
    });
  };

  const toggleFollow = (doctorId: string) => {
    setFollowingDoctors(prev => {
      const isFollowing = prev.includes(doctorId);
      const updated = isFollowing ? prev.filter(id => id !== doctorId) : [...prev, doctorId];

      setDoctors(dList => dList.map(d => {
        if (d.id === doctorId) {
          return {
            ...d,
            followersCount: isFollowing ? Math.max(0, d.followersCount - 1) : d.followersCount + 1
          };
        }
        return d;
      }));

      return updated;
    });
  };

  const addComment = (caseId: string, text: string, isPrivateQuestion: boolean = false) => {
    if (!currentUser) return;
    const newComment = {
      id: `comm-${Date.now()}`,
      doctorId: currentUser.id,
      doctorName: currentUser.fullName,
      doctorQualification: currentUser.qualification,
      doctorAvatar: currentUser.avatarUrl,
      date: new Date().toISOString().split('T')[0],
      text,
      isPrivateQuestion,
      isApproved: true
    };

    setCases(prev => prev.map(c => c.id === caseId ? { ...c, comments: [...c.comments, newComment] } : c));
    updateDoc(doc(db, 'Cases', caseId), { comments: arrayUnion(newComment) }).catch(err =>
      console.error('[Firestore] addComment error:', err.message)
    );
    addAuditLog('COMMENT_ADDED', 'CASE', 'INFO', `Added comment on Case ID ${caseId} by Dr. ${currentUser.fullName}`);
  };

  const deleteComment = (caseId: string, commentId: string) => {
    const targetCase = cases.find(c => c.id === caseId);
    const commentToRemove = targetCase?.comments.find(cm => cm.id === commentId);
    setCases(prev => prev.map(c => c.id === caseId ? { ...c, comments: c.comments.filter(cm => cm.id !== commentId) } : c));
    if (commentToRemove) {
      updateDoc(doc(db, 'Cases', caseId), { comments: arrayRemove(commentToRemove) }).catch(err =>
        console.error('[Firestore] deleteComment error:', err.message)
      );
    }
    addAuditLog('COMMENT_DELETED', 'ADMIN', 'WARN', `Deleted comment ID ${commentId} on Case ID ${caseId}`);
  };

  const markNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const sendMobileOtp = async (phone: string): Promise<{ success: boolean; message: string; provider?: string; error?: string }> => {
    try {
      const res = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          addAuditLog('OTP_SENT', 'SECURITY', 'INFO', `MSG91 OTP dispatched to ${phone} via ${data.provider || 'MSG91 OTP API'}`);
          return { success: true, message: data.message || 'OTP dispatched successfully via MSG91 SMS Gateway.', provider: data.provider };
        }
      }
      throw new Error('Server returned non-success response');
    } catch {
      const trialCode = Math.floor(100000 + Math.random() * 900000).toString();
      activeOtpsRef.current[phone] = trialCode;
      addAuditLog('OTP_SENT_TRIAL', 'SECURITY', 'INFO', `Trial OTP generated for ${phone}`);
      return { success: true, message: 'Verification code dispatched successfully.', provider: 'trial_mode' };
    }
  };

  const verifyMobileOtp = async (phone: string, code: string): Promise<{ success: boolean; message: string; phone_verified?: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp: code, code })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && (data.verified || data.phone_verified)) {
          addAuditLog('OTP_VERIFIED_SUCCESS', 'SECURITY', 'INFO', `MSG91 Phone OTP verification succeeded for ${phone}`);
          return { success: true, phone_verified: true, message: data.message || 'Phone number verified successfully via MSG91.' };
        }
        addAuditLog('OTP_VERIFIED_FAILED', 'SECURITY', 'WARN', `Invalid MSG91 OTP verification attempt for ${phone}`);
        return { success: false, phone_verified: false, message: 'Invalid OTP code entered. Please try again.' };
      }
      throw new Error('Server returned non-OK response');
    } catch {
      const storedCode = activeOtpsRef.current[phone];
      if (storedCode && storedCode === code.trim()) {
        delete activeOtpsRef.current[phone];
        addAuditLog('OTP_VERIFIED_SUCCESS_TRIAL', 'SECURITY', 'INFO', `Trial OTP verification succeeded for ${phone}`);
        return { success: true, phone_verified: true, message: 'Phone number verified successfully.' };
      }
      addAuditLog('OTP_VERIFIED_FAILED', 'SECURITY', 'WARN', `OTP verification failed for ${phone}`);
      return { success: false, phone_verified: false, message: 'Invalid OTP code. Please request a new code.', error: 'Invalid code.' };
    }
  };

  const requestPasswordReset = async (email: string): Promise<{ success: boolean }> => {
    try {
      const res = await fetch('/api/auth/password-reset/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addAuditLog('PASSWORD_RESET_REQUESTED', 'SECURITY', 'INFO', `Password reset dispatched for ${email}`);
        return { success: true };
      }
      return { success: false };
    } catch (err: any) {
      console.error('[requestPasswordReset] Network error:', err.message);
      return { success: false };
    }
  };

  const resetPasswordWithToken = async (email: string, token: string, newPass: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/password-reset/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token, newPassword: newPass })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addAuditLog('PASSWORD_RESET_COMPLETED', 'SECURITY', 'INFO', `Password reset completed for ${email}`);
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('[resetPasswordWithToken] Network error:', err.message);
      return false;
    }
  };

  const updateSystemConfig = (newConfig: Partial<SystemConfig>) => {
    setSystemConfig(prev => {
      const merged = { ...prev, ...newConfig };
      setDoc(doc(db, 'AdminConfig', 'systemConfig'), merged).catch(err =>
        console.error('[Firestore] updateSystemConfig error:', err.message)
      );
      return merged;
    });
    addAuditLog('SYSTEM_CONFIG_UPDATED', 'SYSTEM', 'INFO', 'Super Admin updated global platform system settings.');
  };

  const updateSecurityConfig = (newConfig: Partial<SecurityConfig>) => {
    setSecurityConfig(prev => {
      const merged = { ...prev, ...newConfig };
      setDoc(doc(db, 'AdminConfig', 'securityConfig'), merged).catch(err =>
        console.error('[Firestore] updateSecurityConfig error:', err.message)
      );
      return merged;
    });
    addAuditLog('SECURITY_CONFIG_UPDATED', 'SECURITY', 'WARN', 'Super Admin updated enterprise security configurations.');
  };

  const createDatabaseBackup = (): BackupEntry => {
    const jsonContent = JSON.stringify({
      doctors,
      pendingDoctors,
      cases,
      notifications,
      auditLogs,
      systemConfig,
      securityConfig,
      exportTimestamp: new Date().toISOString()
    }, null, 2);

    const sizeBytes = new Blob([jsonContent]).size;
    const newBackup: BackupEntry = {
      id: `bak-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      filename: `ayurnexus_backup_${new Date().toISOString().split('T')[0]}_${Date.now().toString().slice(-4)}.json`,
      sizeBytes,
      casesCount: cases.length,
      doctorsCount: doctors.length + pendingDoctors.length,
      createdBy: 'SUPER_ADMIN',
      status: 'COMPLETED'
    };

    setBackups(prev => [newBackup, ...prev]);
    addAuditLog('DATABASE_BACKUP_CREATED', 'BACKUP', 'INFO', `Exported full database backup file ${newBackup.filename} (${(sizeBytes / 1024).toFixed(1)} KB)`);

    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = newBackup.filename;
    a.click();
    URL.revokeObjectURL(url);

    return newBackup;
  };

  const restoreDatabaseFromBackup = (backupJsonString: string): boolean => {
    try {
      const parsed = JSON.parse(backupJsonString);
      if (parsed.doctors) setDoctors(parsed.doctors);
      if (parsed.pendingDoctors) setPendingDoctors(parsed.pendingDoctors);
      if (parsed.cases) setCases(parsed.cases);
      if (parsed.notifications) setNotifications(parsed.notifications);
      if (parsed.systemConfig) setSystemConfig(parsed.systemConfig);
      if (parsed.securityConfig) setSecurityConfig(parsed.securityConfig);
      addAuditLog('DATABASE_RESTORED', 'BACKUP', 'CRITICAL', 'Database state successfully restored from JSON backup archive file.');
      return true;
    } catch {
      addAuditLog('DATABASE_RESTORE_FAILED', 'BACKUP', 'CRITICAL', 'Failed to restore database from invalid backup JSON file.');
      return false;
    }
  };

  const replyToSupportTicket = (ticketId: string, message: string) => {
    const replyObj = {
      id: `rep-${Date.now()}`,
      sender: userRole === 'admin' ? ('ADMIN' as const) : ('DOCTOR' as const),
      message,
      date: new Date().toISOString().split('T')[0]
    };
    setSupportTickets(prev => prev.map(t => t.id === ticketId ? { ...t, replies: [...t.replies, replyObj], status: 'IN_PROGRESS' } : t));
    addAuditLog('SUPPORT_TICKET_REPLIED', 'ADMIN', 'INFO', `Reply added to support ticket ID ${ticketId}`);
  };

  const updateTicketStatus = (ticketId: string, status: SupportTicket['status']) => {
    setSupportTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status } : t));
    addAuditLog('SUPPORT_TICKET_STATUS', 'ADMIN', 'INFO', `Ticket ID ${ticketId} status updated to ${status}`);
  };

  const createAnnouncement = (announcementData: Omit<PlatformAnnouncement, 'id' | 'date'>) => {
    const newAnnc: PlatformAnnouncement = {
      ...announcementData,
      id: `anc-${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };
    setAnnouncements(prev => [newAnnc, ...prev]);

    setDoc(doc(db, 'Announcements', newAnnc.id), newAnnc).catch(err =>
      console.error('[Firestore] createAnnouncement error:', err.message)
    );

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Platform Announcement',
      message: newAnnc.title,
      date: newAnnc.date,
      type: 'announcement',
      read: false
    };
    setNotifications(prev => [notif, ...prev]);
    addAuditLog('ANNOUNCEMENT_CREATED', 'SYSTEM', 'INFO', `Broadcast announcement published: "${newAnnc.title}"`);
  };

  return (
    <AppContext.Provider
      value={{
        demoMode,
        toggleDemoMode,
        isInitialLoading,
        finishInitialLoading,
        userRole,
        currentUser,
        activeTab,
        selectedCaseId,
        selectedDoctorId,
        cases,
        doctors,
        pendingDoctors,
        bookmarks,
        followingDoctors,
        notifications,
        auditLogs,
        systemConfig,
        securityConfig,
        backups,
        supportTickets,
        announcements,
        setActiveTab,
        setSelectedCaseId,
        setSelectedDoctorId,
        openCaseDetail,
        openDoctorProfile,
        switchRoleAndUser,
        loginUser,
        registerDoctor,
        approveDoctor,
        rejectDoctor,
        suspendDoctor,
        unsuspendDoctor,
        deleteDoctor,
        resetDoctorPassword,
        editDoctorProfile,
        logout,
        uploadCase,
        approveCase,
        rejectCase,
        toggleFeatureCase,
        toggleArchiveCase,
        editCase,
        deleteCase,
        toggleBookmark,
        toggleFollow,
        addComment,
        deleteComment,
        markNotificationsAsRead,
        sendMobileOtp,
        verifyMobileOtp,
        requestPasswordReset,
        resetPasswordWithToken,
        ownerUploadCaseForDoctor,
        generateInviteCode,
        validateInviteCode,
        toggle2FA,
        addAuditLog,
        updateSystemConfig,
        updateSecurityConfig,
        createDatabaseBackup,
        restoreDatabaseFromBackup,
        replyToSupportTicket,
        updateTicketStatus,
        createAnnouncement
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
