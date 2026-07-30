export type UserRole = 'guest' | 'doctor' | 'admin' | 'owner';

export type DoctorVerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended' | 'beta_bypass_unverified';

export type QualificationType = 'BAMS' | 'MD (Ayurveda)' | 'MS (Ayurveda)' | 'PhD (Ayurveda)' | 'BAMS, MD' | 'Others';

export interface DoctorProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  state: string;
  qualification: QualificationType;
  registrationNumber?: string | null;
  medical_registration_number?: string | null;
  medicalCouncil: string;
  experienceYears?: number;
  specialization?: string;
  hospitalClinic?: string;
  degreeCertUrl?: string | null;
  degree_certificate_url?: string | null;
  registrationCertUrl?: string | null;
  registration_certificate_url?: string | null;
  govtIdUrl?: string | null;
  government_id_url?: string | null;
  status: DoctorVerificationStatus;
  rejectionReason?: string;
  isSuspended?: boolean;
  avatarUrl?: string;
  bio?: string;
  followersCount: number;
  viewsCount: number;
  bookmarksCount: number;
  casesUploadedCount: number;
  researchPapers?: Array<{ id: string; title: string; journal: string; year: number; linkUrl?: string }>;
  joinedDate: string;
  isEmailVerified?: boolean | null;
  email_verified?: boolean | null;
  isMobileOtpVerified?: boolean | null;
  phone_otp_verified?: boolean | null;
  phone_verified?: boolean | null;
  beta_invite_code?: string | null;
  is2FAEnabled?: boolean;
  twoFAType?: 'AUTHENTICATOR' | 'SMS_OTP';
  lastLoginAt?: string;
}

export type PrakritiType = 'Vata' | 'Pitta' | 'Kapha' | 'Vata-Pitta' | 'Pitta-Kapha' | 'Vata-Kapha' | 'Tridoshaja';
export type AgniType = 'Sama Agni' | 'Manda Agni' | 'Tikshna Agni' | 'Visham Agni';
export type KosthaType = 'Mridu' | 'Madhyam' | 'Krura';
export type OutcomeCategory = 'Complete Recovery' | 'Partial Recovery' | 'Relapse';

export interface MedicineEntry {
  id: string;
  date: string;
  medicineName: string;
  dosage: string;
  dosageForm: string; // Vati, Churna, Asava, Kwath, Taila, Ghrita, Bhasma, Rasayana, etc.
  ingredients: string;
  timing: string; // Before food, After food, Empty stomach, Bedtime, etc.
  duration: string; // e.g., 30 days
  anupana: string; // Warm water, Milk, Honey, Ghee, Kashaya
  reasonForPrescription: string;
}

export interface PanchakarmaEntry {
  id: string;
  procedure: string; // Vamana, Virechana, Basti (Niruha/Anuvasana), Nasya, Raktamokshana, Shirodhara, Abhyanga, Swedana, Janu Basti
  materialsUsed: string; // Oils, decoctions, powders used
  timeOfDay: string;
  duration: string;
  observations: string;
}

export interface FollowUpEntry {
  id: string;
  date: string;
  symptoms: string;
  improvementPercent: number; // 0 to 100
  changesInMedicines: string;
  doctorNotes: string;
}

export interface CaseAttachment {
  id: string;
  name: string;
  fileName?: string;
  type: 'MRI' | 'X-Ray' | 'Blood Report' | 'PDF' | 'Image' | 'Consent Form' | 'Other';
  url: string;
  fileUrl?: string;
  size: string;
  virusScanStatus?: 'CLEAN' | 'SCANNING' | 'FLAGGED';
}

export interface CaseComment {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorQualification: string;
  doctorAvatar?: string;
  date: string;
  text: string;
  isPrivateQuestion?: boolean;
  isApproved?: boolean;
  isFlagged?: boolean;
}

export type CaseStatus = 'approved' | 'pending' | 'rejected' | 'archived' | 'published';

export interface ClinicalCase {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  doctorId: string;
  doctorName: string;
  doctorQualification: string;
  doctorSpecialization?: string;
  doctorAvatar?: string;
  doctorLocation?: string;
  isVerifiedDoctor: boolean;
  status?: CaseStatus;
  isFeatured?: boolean;

  // Step 1: Disease Info
  disease: {
    ayurvedicName: string;
    modernName?: string;
    imageUrl?: string;
    category: string; // E.g., Asthi-Sandhi, Pranavaha, Annavaha, Raktavaha, Rasavaha
  };

  // Step 2: Patient Details
  patient: {
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    occupation: string;
    heightCm: number;
    weightKg: number;
    bmi: number;
    region: string;
    diet?: string;
    lifestyle?: string;
    addictionHistory?: string;
  };

  // Step 3: Ayurvedic Assessment
  assessment: {
    prakriti: PrakritiType;
    vikriti: string;
    dosha: string; // Primary dosha involvement e.g. Vata-Kaphaja
    dushya: string; // Ras, Rakta, Mamsa, Meda, Asthi, Majja, Shukra
    agni: AgniType;
    ama: 'Sama (Ama present)' | 'Nirama (Ama absent)';
    kostha: KosthaType;
    sara?: string;
    satva?: string;
    satmya?: string;
    bala?: string;
    vaya?: string;
    desha?: string;
    kala?: string;
    srotas?: string; // E.g., Annavaha Srotas, Asthivaha Srotas
    rogaMarga?: string; // Bahya, Abhyantara, Madhyama
    samprapti?: string; // Pathology mechanism in Ayurveda
  };

  // Step 4: Patient History
  history: {
    chiefComplaints: string;
    historyOfPresentIllness: string;
    pastHistory?: string;
    familyHistory?: string;
    investigations: Array<{ type: string; title: string; fileUrl?: string; fileName?: string; url?: string; date: string }>;
  };

  // Step 5: Diagnosis
  diagnosis: {
    ayurvedicDiagnosis: string;
    modernDiagnosis?: string;
    clinicalReasoning: string;
    differentialDiagnosis?: string;
  };

  // Step 6: Treatment
  treatment: {
    medicines: MedicineEntry[];
    panchakarma: PanchakarmaEntry[];
    dietPathya: string[];
    dietApathya: string[];
    lifestyleAdvice: string[];
    yogaExercises: string[];
  };

  // Step 7: Follow-up
  followUps: FollowUpEntry[];

  // Step 8: Outcome
  outcome: {
    painScoreBefore: number; // 0-10
    painScoreAfter: number; // 0-10
    romBefore?: string; // Range of motion before
    romAfter?: string; // Range of motion after
    functionalImprovement: string;
    outcomeCategory: OutcomeCategory;
    beforeImageUrls?: string[];
    afterImageUrls?: string[];
  };

  // Step 9: Personal Notes
  personalNotes: {
    privateDoctorNotes?: string;
    advice?: string;
    precautions?: string;
    specialObservations?: string;
    clinicalPearls?: string;
  };

  // Step 10: Attachments & Consent
  attachments: CaseAttachment[];
  hasPatientConsent: boolean;

  // Interactions
  stats: {
    views: number;
    bookmarksCount: number;
    likesCount: number;
  };
  comments: CaseComment[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  type: 'verification' | 'follower' | 'comment' | 'admin' | 'security' | 'announcement';
  read: boolean;
  linkTab?: string;
  caseId?: string;
  commentSnippet?: string;
  commentatorName?: string;
  diseaseName?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userEmail: string;
  userRole: string;
  action: string;
  category: 'AUTH' | 'VERIFICATION' | 'CASE' | 'ADMIN' | 'SECURITY' | 'BACKUP' | 'SYSTEM';
  ipAddress: string;
  severity: 'INFO' | 'WARN' | 'CRITICAL';
  details: string;
}

export interface InviteCode {
  code: string;
  generatedBy: string;
  createdAt: string;
  isUsed: boolean;
  usedByEmail?: string;
  is_reusable?: boolean;
  unlimited?: boolean;
}

export interface SystemConfig {
  platformName: string;
  tagline: string;
  logoUrl: string;
  homepageBannerText: string;
  announcementBannerText: string;
  showAnnouncementBanner: boolean;
  maintenanceMode: boolean;
  betaRegistrationMode: 'OPEN' | 'CLOSED' | 'INVITE_ONLY';
  inviteCodes: InviteCode[];
  otpGatewayProvider: 'Twilio SMS' | 'Firebase OTP' | 'MSG91';
  emailTemplates: {
    verificationApproved: string;
    verificationRejected: string;
    welcomeDoctor: string;
    passwordReset: string;
  };
  footerContactEmail: string;
  footerContactPhone: string;
  privacyPolicy: string;
  termsConditions: string;
  cookiePolicy: string;
}

export interface SecurityConfig {
  sessionTimeoutMinutes: number;
  maxFailedLoginsBeforeLock: number;
  lockoutDurationMinutes: number;
  requireMobileOtpForDoctorSignup: boolean;
  requireVirusScanOnAttachments: boolean;
  csrfProtectionEnabled: boolean;
  sqlInjectionProtectionEnabled: boolean;
}

export interface BackupEntry {
  id: string;
  timestamp: string;
  filename: string;
  sizeBytes: number;
  casesCount: number;
  doctorsCount: number;
  createdBy: string;
  status: 'COMPLETED' | 'RESTORED';
}

export interface SupportTicket {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorEmail: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  date: string;
  replies: Array<{ id: string; sender: 'DOCTOR' | 'ADMIN'; message: string; date: string }>;
}

export interface PlatformAnnouncement {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  targetRole: 'ALL' | 'VERIFIED_ONLY' | 'PENDING_ONLY';
  isPinned: boolean;
  active: boolean;
}

