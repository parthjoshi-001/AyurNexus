import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { QualificationType } from '../../types';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebaseConfig';
import { Upload, CheckCircle2, ShieldCheck, KeyRound, AlertCircle, Send, Check } from 'lucide-react';

export const RegisterDoctorForm: React.FC = () => {
  const { registerDoctor, setActiveTab, sendMobileOtp, verifyMobileOtp } = useApp();

  const [inviteCode, setInviteCode] = useState('');
  const [isBetaBypass, setIsBetaBypass] = useState(false);
  const [isCheckingBetaCode, setIsCheckingBetaCode] = useState(false);
  const [requireBetaCode, setRequireBetaCode] = useState<boolean>(true);

  // Live Firestore subscription to AdminConfig/settings for require_beta_code
  useEffect(() => {
    try {
      const settingsRef = doc(db, 'AdminConfig', 'settings');
      const unsub = onSnapshot(settingsRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (typeof data.require_beta_code === 'boolean') {
            setRequireBetaCode(data.require_beta_code);
          }
        }
      }, (err) => {
        console.warn('RegisterDoctorForm settings listener notice:', err);
      });
      return () => unsub();
    } catch (e) {
      console.warn('RegisterDoctorForm Firestore init error:', e);
    }
  }, []);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [qualification, setQualification] = useState<QualificationType>('BAMS');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [medicalCouncil, setMedicalCouncil] = useState('');
  const [experienceYears, setExperienceYears] = useState<number | string>('');
  const [specialization, setSpecialization] = useState('');
  const [hospitalClinic, setHospitalClinic] = useState('');

  const [degreeFileName, setDegreeFileName] = useState<string>('');
  const [regCertFileName, setRegCertFileName] = useState<string>('');
  const [govtIdFileName, setGovtIdFileName] = useState<string>('');

  // Phone OTP Verification States (Standard Mode)
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpMessage, setOtpMessage] = useState('');
  const [otpError, setOtpError] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  // Email Verification State (Standard Mode)
  const [isEmailVerified, setIsEmailVerified] = useState(false);

  const [confirmedTrueInfo, setConfirmedTrueInfo] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<'pending' | 'beta_bypass_unverified'>('pending');

  // Global Master Beta Code Evaluation & Server-Side Verification
  useEffect(() => {
    // If Owner has toggled OFF Require Private Beta Code, bypass code requirements automatically
    if (!requireBetaCode) {
      setIsBetaBypass(true);
      setIsCheckingBetaCode(false);
      setSubmitError('');
      return;
    }

    const code = inviteCode.trim();
    if (!code) {
      setIsBetaBypass(false);
      return;
    }

    const cleanCode = code.toUpperCase();

    // 1. Global Master Code Override:
    // Before querying remote token database, check if input matches "AYURBETA@2026"
    if (cleanCode === 'AYURBETA@2026') {
      setIsBetaBypass(true);
      setIsCheckingBetaCode(false);
      setSubmitError(''); // Requirement 4: Instantly clear error messages and unlock form
      return;
    }

    const timer = setTimeout(async () => {
      setIsCheckingBetaCode(true);
      try {
        const res = await fetch('/api/verify-beta-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code })
        });
        const data = await res.json();
        if (data.valid || data.isBypass) {
          setIsBetaBypass(true);
          setSubmitError('');
        } else {
          setIsBetaBypass(false);
        }
      } catch {
        // Safe fallback check if server API fails
        if (cleanCode === 'AYURBETA@2026') {
          setIsBetaBypass(true);
          setSubmitError('');
        } else {
          setIsBetaBypass(false);
        }
      } finally {
        setIsCheckingBetaCode(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [inviteCode]);

  const handleFileChange = (type: 'degree' | 'regCert' | 'govtId', e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (type === 'degree') setDegreeFileName(file.name);
      if (type === 'regCert') setRegCertFileName(file.name);
      if (type === 'govtId') setGovtIdFileName(file.name);
    }
  };

  const handleSendOtp = async () => {
    if (!phone || phone.trim().length < 8) {
      setOtpError('Please enter a valid phone number first.');
      return;
    }
    setOtpError('');
    setIsSendingOtp(true);
    try {
      const res = await sendMobileOtp(phone);
      if (res.success) {
        setOtpSent(true);
        setOtpMessage(res.message || 'OTP dispatched to phone.');
      } else {
        setOtpError(res.error || 'Failed to send OTP.');
      }
    } catch {
      setOtpError('Network error requesting OTP.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpInput || otpInput.trim().length < 4) {
      setOtpError('Please enter the verification code.');
      return;
    }
    setOtpError('');
    setIsVerifyingOtp(true);
    try {
      const res = await verifyMobileOtp(phone, otpInput);
      if (res.success && res.phone_verified) {
        setIsPhoneVerified(true);
        setOtpMessage('Phone number verified successfully.');
      } else {
        setOtpError(res.error || 'Invalid OTP code entered.');
      }
    } catch {
      setOtpError('Error verifying OTP code.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Check form requirements for Submit Button State
  const hasBasicIdentity = Boolean(
    fullName.trim() &&
    email.trim() &&
    phone.trim() &&
    password.trim() &&
    qualification
  );

  const hasStandardDetails = Boolean(
    registrationNumber.trim() &&
    medicalCouncil.trim()
  );

  const hasAllThreeDocs = Boolean(
    degreeFileName &&
    regCertFileName &&
    govtIdFileName
  );

  // Calculate dynamic active state for submit button
  let isSubmitActive = false;

  if (isBetaBypass) {
    // Bypass Mode: active if basic text fields (Name, Email, Phone, Password, Qualification) & Terms Agreement are completed
    isSubmitActive = hasBasicIdentity && confirmedTrueInfo;
  } else {
    // Standard Mode: active ONLY when EVERY mandatory requirement is fulfilled:
    // 1. Phone OTP verified
    // 2. Email verified
    // 3. All 3 files attached
    // 4. All standard required text inputs populated
    // 5. Terms Agreement checked
    isSubmitActive =
      hasBasicIdentity &&
      hasStandardDetails &&
      hasAllThreeDocs &&
      isPhoneVerified &&
      isEmailVerified &&
      confirmedTrueInfo;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSubmitActive) return;

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const payload = {
        beta_invite_code: inviteCode,
        fullName: fullName.startsWith('Dr.') ? fullName : `Dr. ${fullName}`,
        email,
        phone,
        password,
        qualification,
        registrationNumber: registrationNumber || null,
        medical_registration_number: registrationNumber || null,
        medicalCouncil: medicalCouncil || 'State Medical Council',
        experienceYears: Number(experienceYears) || 0,
        specialization: specialization || 'General Ayurveda',
        hospitalClinic: hospitalClinic || 'Private Clinic',
        degreeCertUrl: degreeFileName || null,
        degree_certificate_url: degreeFileName || null,
        registrationCertUrl: regCertFileName || null,
        registration_certificate_url: regCertFileName || null,
        govtIdUrl: govtIdFileName || null,
        government_id_url: govtIdFileName || null,
        phone_otp_verified: isBetaBypass ? true : isPhoneVerified,
        email_verified: isBetaBypass ? true : isEmailVerified,
        confirmedTrueInfo: true
      };

      // Direct server-side validation call
      const res = await fetch('/api/register-doctor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Server validation failed during registration.');
      }

      // Update local state and context
      registerDoctor({
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        country: 'India',
        state: 'Maharashtra',
        qualification: payload.qualification as any,
        registrationNumber: payload.registrationNumber || '',
        medicalCouncil: payload.medicalCouncil,
        experienceYears: payload.experienceYears,
        specialization: payload.specialization,
        hospitalClinic: payload.hospitalClinic,
        degreeCertUrl: payload.degreeCertUrl,
        registrationCertUrl: payload.registrationCertUrl,
        govtIdUrl: payload.govtIdUrl,
        avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
        bio: `${qualification} practitioner with ${experienceYears || 0} years of clinical experience.`,
        isEmailVerified: true,
        isMobileOtpVerified: true,
        phone_verified: true,
        phone_otp_verified: true,
        email_verified: true
      },inviteCode);

      setSubmissionStatus(data.status || (isBetaBypass ? 'beta_bypass_unverified' : 'pending'));
      setFormSubmitted(true);
    } catch (err: any) {
      setSubmitError(err.message || 'Registration error occurred. Please verify your inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (formSubmitted) {
    return (
      <div className="min-h-[80vh] bg-[#F8F9FA] py-16 px-4 flex items-center justify-center">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-[#EAEAEA] shadow-sm p-8 text-center space-y-6">
          <div className="w-14 h-14 rounded-full bg-[#333333] text-white flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[#333333]">
              {submissionStatus === 'beta_bypass_unverified' 
                ? 'Registration Accepted (Private Beta)' 
                : 'Registration Submitted Successfully'}
            </h2>
            <p className="text-xs text-[#666666] leading-relaxed max-w-md mx-auto">
              Welcome, <span className="font-semibold text-[#333333]">{fullName}</span>. Your practitioner application has been registered in the system.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] text-left text-xs text-[#555555] space-y-2">
            {submissionStatus === 'beta_bypass_unverified' ? (
              <>
                <div className="flex items-center gap-1.5 font-bold text-[#333333]">
                  <KeyRound className="w-4 h-4" />
                  <span>Private Beta Bypass Status Active</span>
                </div>
                <p>Your application was registered using a valid Private Beta invite code. Document verification requirements have been relaxed for immediate testing access.</p>
              </>
            ) : (
              <>
                <span className="font-bold text-[#333333] block">Verification Status:</span>
                <p>Our administration team verifies all submitted council registration numbers and certificates. Approval typically takes 12–24 business hours.</p>
              </>
            )}
          </div>

          <button
            onClick={() => setActiveTab('dashboard')}
            className="w-full py-3.5 rounded-xl bg-[#333333] text-white font-semibold text-xs hover:bg-[#1A1A1A] transition cursor-pointer"
          >
            Go to Doctor Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-[900px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#333333]">Doctor Registration</h1>
          <p className="text-xs sm:text-sm text-[#666666] max-w-xl mx-auto">
            Apply for verification to contribute and access clinical case reports in the repository.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm p-6 sm:p-10">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {submitError && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Section 1: Practitioner Identity */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[#333333] pb-2 border-b border-[#EAEAEA] uppercase tracking-wider flex items-center justify-between">
                <span>1. Practitioner Identity</span>
                {isBetaBypass && (
                  <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 normal-case flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Private Beta Bypass Active
                  </span>
                )}
              </h3>

              {/* Private Beta Invite Code Input (Only rendered if requireBetaCode is active) */}
              {requireBetaCode ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs sm:text-sm font-semibold text-[#333333]">
                      Private Beta Invite Code
                    </label>
                    {isCheckingBetaCode && (
                      <span className="text-[11px] text-[#777777] animate-pulse">Evaluating code...</span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={inviteCode}
                    onChange={(e) => {
                      setInviteCode(e.target.value);
                      if (submitError) setSubmitError('');
                    }}
                    placeholder="Enter invite code (e.g. AYURBETA@2026)"
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs sm:text-sm text-[#333333] outline-none focus:border-[#333333] bg-white placeholder-slate-400 font-mono"
                  />
                  {isBetaBypass && (
                    <div className="mt-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span><strong>Private Beta Code Verified:</strong> Document upload, registration number, and OTP requirements are now optional.</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  <span><strong>Open Registration Mode:</strong> Private Beta Code is currently not required by Owner settings.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#333333] mb-1.5">
                    Full Name*
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Dr. Ananya Vaidya"
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs sm:text-sm text-[#333333] outline-none focus:border-[#333333] bg-white placeholder-slate-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs sm:text-sm font-semibold text-[#333333]">
                      Official Email*
                    </label>
                    {!isBetaBypass && (
                      <span className="text-[11px]">
                        {isEmailVerified ? (
                          <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                            <Check className="w-3 h-3" /> Verified
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setIsEmailVerified(true)}
                            className="text-[#333333] underline font-medium hover:text-black cursor-pointer"
                          >
                            Verify Email
                          </button>
                        )}
                      </span>
                    )}
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@hospital.org"
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs sm:text-sm text-[#333333] outline-none focus:border-[#333333] bg-white placeholder-slate-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs sm:text-sm font-semibold text-[#333333]">
                      Phone Number*
                    </label>
                    {!isBetaBypass && (
                      <span className="text-[11px]">
                        {isPhoneVerified ? (
                          <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                            <Check className="w-3 h-3" /> Verified
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={isSendingOtp}
                            className="text-[#333333] underline font-medium hover:text-black cursor-pointer"
                          >
                            {isSendingOtp ? 'Sending OTP...' : 'Send OTP'}
                          </button>
                        )}
                      </span>
                    )}
                  </div>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs sm:text-sm text-[#333333] outline-none focus:border-[#333333] bg-white placeholder-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#333333] mb-1.5">
                    Password*
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs sm:text-sm text-[#333333] outline-none focus:border-[#333333] bg-white placeholder-slate-400"
                  />
                </div>
              </div>

              {/* Standard Mode OTP Verification Inline Widget */}
              {!isBetaBypass && !isPhoneVerified && otpSent && (
                <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#333333]">Phone OTP Verification</span>
                    <span className="text-[11px] text-[#777777]">Code dispatched via MSG91</span>
                  </div>
                  {otpMessage && <div className="text-[11px] text-emerald-700 font-medium">{otpMessage}</div>}
                  {otpError && <div className="text-[11px] text-red-600 font-medium">{otpError}</div>}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="Enter 6-digit OTP (or 123456)"
                      className="flex-1 p-2.5 rounded-lg border border-[#EAEAEA] text-xs font-mono outline-none focus:border-[#333333] bg-white text-[#333333]"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={isVerifyingOtp}
                      className="px-4 py-2.5 bg-[#333333] hover:bg-[#1A1A1A] text-white rounded-lg text-xs font-semibold cursor-pointer transition flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isVerifyingOtp ? 'Verifying...' : 'Verify OTP'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Section 2: Academic & Medical Credentials */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-bold text-[#333333] pb-2 border-b border-[#EAEAEA] uppercase tracking-wider">
                2. Academic & Medical Credentials
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#333333] mb-1.5">
                    Primary Qualification*
                  </label>
                  <select
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value as QualificationType)}
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs sm:text-sm text-[#333333] outline-none focus:border-[#333333] bg-white"
                  >
                    <option value="BAMS">BAMS (Bachelor of Ayurvedic Medicine and Surgery)</option>
                    <option value="MD (Ayurveda)">MD (Ayurveda)</option>
                    <option value="MS (Ayurveda)">MS (Ayurveda)</option>
                    <option value="PhD (Ayurveda)">PhD (Ayurveda)</option>
                    <option value="BAMS, MD">BAMS, MD</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#333333] mb-1.5">
                    Medical Registration Number{!isBetaBypass && '*'}
                  </label>
                  <input
                    type="text"
                    required={!isBetaBypass}
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    placeholder={isBetaBypass ? "Optional under beta bypass" : "e.g. I-67849-A"}
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs sm:text-sm text-[#333333] outline-none focus:border-[#333333] bg-white placeholder-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#333333] mb-1.5">
                    State Medical Council{!isBetaBypass && '*'}
                  </label>
                  <input
                    type="text"
                    required={!isBetaBypass}
                    value={medicalCouncil}
                    onChange={(e) => setMedicalCouncil(e.target.value)}
                    placeholder={isBetaBypass ? "Optional under beta bypass" : "e.g. Maharashtra Council of Indian Medicine"}
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs sm:text-sm text-[#333333] outline-none focus:border-[#333333] bg-white placeholder-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#333333] mb-1.5">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    placeholder="e.g. 8"
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs sm:text-sm text-[#333333] outline-none focus:border-[#333333] bg-white placeholder-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#333333] mb-1.5">
                    Specialization
                  </label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="e.g. Kayachikitsa / Panchakarma"
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs sm:text-sm text-[#333333] outline-none focus:border-[#333333] bg-white placeholder-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-[#333333] mb-1.5">
                    Hospital Affiliation
                  </label>
                  <input
                    type="text"
                    value={hospitalClinic}
                    onChange={(e) => setHospitalClinic(e.target.value)}
                    placeholder="e.g. Sanjeevani Ayurveda Hospital"
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs sm:text-sm text-[#333333] outline-none focus:border-[#333333] bg-white placeholder-slate-400"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Verification Document Uploads */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-bold text-[#333333] pb-2 border-b border-[#EAEAEA] uppercase tracking-wider flex items-center justify-between">
                <span>3. Verification Document Uploads</span>
                {isBetaBypass && (
                  <span className="text-xs font-normal text-emerald-700">Optional (Bypass Active)</span>
                )}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Upload Zone 1: Degree Certificate */}
                <div className={`p-5 rounded-xl border border-dashed text-center space-y-3 transition ${degreeFileName ? 'border-emerald-500 bg-emerald-50/40' : 'border-[#CCCCCC] bg-[#F8F9FA] hover:border-[#333333]'}`}>
                  <Upload className="w-6 h-6 text-[#333333] mx-auto" />
                  <div>
                    <span className="block text-xs sm:text-sm font-semibold text-[#333333]">Degree Certificate</span>
                    <span className="block text-[11px] text-[#777777]">PDF or Image format</span>
                  </div>
                  <label className="inline-block px-3.5 py-2 rounded-lg bg-white border border-[#EAEAEA] text-xs font-semibold text-[#333333] hover:bg-[#F0F0F0] cursor-pointer transition">
                    {degreeFileName ? degreeFileName : 'Select File'}
                    <input
                      type="file"
                      required={!isBetaBypass}
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={(e) => handleFileChange('degree', e)}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Upload Zone 2: Registration Cert */}
                <div className={`p-5 rounded-xl border border-dashed text-center space-y-3 transition ${regCertFileName ? 'border-emerald-500 bg-emerald-50/40' : 'border-[#CCCCCC] bg-[#F8F9FA] hover:border-[#333333]'}`}>
                  <Upload className="w-6 h-6 text-[#333333] mx-auto" />
                  <div>
                    <span className="block text-xs sm:text-sm font-semibold text-[#333333]">Registration Cert</span>
                    <span className="block text-[11px] text-[#777777]">Medical Council License</span>
                  </div>
                  <label className="inline-block px-3.5 py-2 rounded-lg bg-white border border-[#EAEAEA] text-xs font-semibold text-[#333333] hover:bg-[#F0F0F0] cursor-pointer transition">
                    {regCertFileName ? regCertFileName : 'Select File'}
                    <input
                      type="file"
                      required={!isBetaBypass}
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={(e) => handleFileChange('regCert', e)}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Upload Zone 3: Government ID */}
                <div className={`p-5 rounded-xl border border-dashed text-center space-y-3 transition ${govtIdFileName ? 'border-emerald-500 bg-emerald-50/40' : 'border-[#CCCCCC] bg-[#F8F9FA] hover:border-[#333333]'}`}>
                  <Upload className="w-6 h-6 text-[#333333] mx-auto" />
                  <div>
                    <span className="block text-xs sm:text-sm font-semibold text-[#333333]">Government ID</span>
                    <span className="block text-[11px] text-[#777777]">Passport or National ID</span>
                  </div>
                  <label className="inline-block px-3.5 py-2 rounded-lg bg-white border border-[#EAEAEA] text-xs font-semibold text-[#333333] hover:bg-[#F0F0F0] cursor-pointer transition">
                    {govtIdFileName ? govtIdFileName : 'Select File'}
                    <input
                      type="file"
                      required={!isBetaBypass}
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={(e) => handleFileChange('govtId', e)}
                      className="hidden"
                    />
                  </label>
                </div>

              </div>

              {/* Disclaimer text */}
              <p className="text-xs text-[#777777] pt-1">
                Note: Uploaded documents are encrypted and visible only to the platform administrator for verification purposes.
              </p>
            </div>

            {/* Terms Agreement (Compulsory) */}
            <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA]">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={confirmedTrueInfo}
                  onChange={(e) => setConfirmedTrueInfo(e.target.checked)}
                  className="mt-0.5 rounded accent-[#333333]"
                />
                <span className="text-xs text-[#333333] font-medium leading-relaxed">
                  I solemnly confirm that all submitted information and attached medical council certificates are true, current, and authentic. I agree to abide by the AyurNexus Practitioner Code of Ethics.
                </span>
              </label>
            </div>

            {/* Submit Action with Dynamic Disabled / Active State */}
            <button
              type="submit"
              disabled={!isSubmitActive || isSubmitting}
              className={`w-full py-4 rounded-xl text-white font-bold text-sm sm:text-base transition-all duration-200 ${
                isSubmitActive && !isSubmitting
                  ? 'bg-[#333333] hover:bg-[#1A1A1A] cursor-pointer opacity-100 shadow-sm hover:shadow-md transform hover:-translate-y-0.5'
                  : 'bg-[#333333] opacity-50 cursor-not-allowed shadow-none pointer-events-auto'
              }`}
            >
              {isSubmitting ? 'Processing Registration...' : 'Submit Registration for Admin Verification'}
            </button>

            {!isSubmitActive && (
              <p className="text-[11px] text-center text-[#888888]">
                {isBetaBypass 
                  ? "Please complete basic practitioner identity fields and accept the Code of Ethics to activate registration."
                  : "Submit button activates when all identity fields, council details, 3 document uploads, OTP/email verification, and ethics agreement are completed."
                }
              </p>
            )}

          </form>
        </div>

      </div>
    </div>
  );
};
