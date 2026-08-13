import { AuditLogEntry, BackupEntry, PlatformAnnouncement, SecurityConfig, SupportTicket, SystemConfig } from '../types';

export const INITIAL_SYSTEM_CONFIG: SystemConfig = {
  platformName: 'AyurNexus',
  tagline: 'Global Verified Ayurvedic Clinical Knowledge Repository',
  logoUrl: '/favicon.ico',
  homepageBannerText: 'AyurNexus — Connecting Verified Practitioners Worldwide for Evidence-Based Ayurveda',
  announcementBannerText: '📢 Welcome to AyurNexus Clinical Private Beta Demonstration Platform.',
  showAnnouncementBanner: false,
  maintenanceMode: false,
  betaRegistrationMode: 'INVITE_ONLY',
  inviteCodes: [
    { code: 'AYURBETA@2026', generatedBy: 'system', createdAt: '2026-07-29', isUsed: false, is_reusable: true, unlimited: true },
    { code: 'BETA-AYUR-2026', generatedBy: 'parth.ayurnexus@gmail.com', createdAt: '2026-07-24', isUsed: false },
    { code: 'NEXUS-CLINICAL-77', generatedBy: 'parth.ayurnexus@gmail.com', createdAt: '2026-07-24', isUsed: false }
  ],
  otpGatewayProvider: 'Twilio SMS',
  emailTemplates: {
    verificationApproved: 'Dear Dr. {{doctorName}},\n\nWe are pleased to inform you that your medical council registration and degree documents have been verified by the AyurNexus Clinical Board. You now have full clinical case publishing rights.\n\nBest regards,\nAyurNexus Verification Team',
    verificationRejected: 'Dear Dr. {{doctorName}},\n\nYour application for doctor verification requires additional documentation. Reason: {{reason}}\n\nPlease update your credentials in the dashboard.\n\nAyurNexus Team',
    welcomeDoctor: 'Welcome to AyurNexus, Dr. {{doctorName}}! Your registration is under review.',
    passwordReset: 'Use code {{resetCode}} to reset your AyurNexus practitioner account password.'
  },
  footerContactEmail: 'clinical@ayurnexus.org',
  footerContactPhone: '+91 1800-AYUR-NEXUS',
  privacyPolicy: 'AyurNexus adheres strictly to HIPAA & WHO clinical data privacy guidelines. All patient details are de-identified.',
  termsConditions: 'Only verified Ayurvedic medical practitioners (BAMS, MD, MS, PhD) with valid state medical council registration may publish clinical case studies.',
  cookiePolicy: 'AyurNexus uses essential cookies for secure doctor authentication and session state persistence.'
};

export const INITIAL_SECURITY_CONFIG: SecurityConfig = {
  sessionTimeoutMinutes: 15,
  maxFailedLoginsBeforeLock: 5,
  lockoutDurationMinutes: 15,
  requireMobileOtpForDoctorSignup: true,
  requireVirusScanOnAttachments: true,
  csrfProtectionEnabled: true,
  sqlInjectionProtectionEnabled: true
};

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log-sys-init',
    timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    userEmail: 'system@ayurnexus.org',
    userRole: 'system',
    action: 'PLATFORM_INITIALIZED',
    category: 'SYSTEM',
    ipAddress: '127.0.0.1',
    severity: 'INFO',
    details: 'AyurNexus private demonstration environment initialized successfully.'
  }
];

export const INITIAL_BACKUPS: BackupEntry[] = [];

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [];

export const INITIAL_ANNOUNCEMENTS: PlatformAnnouncement[] = [];
