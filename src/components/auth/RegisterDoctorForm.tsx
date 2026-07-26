import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { QualificationType } from '../../types';
import { evaluatePasswordStrength, simulateVirusScan } from '../../lib/security';
import { 
  ShieldCheck, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  User, 
  Mail, 
  Phone, 
  Building, 
  MapPin, 
  Award, 
  Lock, 
  Clock, 
  ShieldAlert,
  ArrowRight,
  Smartphone,
  Check,
  Shield,
  Loader2,
  RefreshCw,
  Send,
  Sparkles
} from 'lucide-react';

export const RegisterDoctorForm: React.FC = () => {
  const { registerDoctor, setActiveTab, sendMobileOtp, verifyMobileOtp, systemConfig } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [country, setCountry] = useState('India');
  const [state, setState] = useState('Maharashtra');
  const [qualification, setQualification] = useState<QualificationType>('BAMS');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [medicalCouncil, setMedicalCouncil] = useState('Maharashtra Council of Indian Medicine (MCIM)');
  const [experienceYears, setExperienceYears] = useState<number>(5);
  const [specialization, setSpecialization] = useState('Kayachikitsa');
  const [hospitalClinic, setHospitalClinic] = useState('Vedic Health Clinic');

  // File upload state & scan badges
  const [degreeFileName, setDegreeFileName] = useState<string | null>(null);
  const [regCertFileName, setRegCertFileName] = useState<string | null>(null);
  const [govtIdFileName, setGovtIdFileName] = useState<string | null>(null);
  const [scanBadges, setScanBadges] = useState<Record<string, string>>({});

  // Mobile OTP state
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [userOtpInput, setUserOtpInput] = useState('');
  const [isMobileVerified, setIsMobileVerified] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpSuccessMsg, setOtpSuccessMsg] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);

  const digitRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [confirmedTrueInfo, setConfirmedTrueInfo] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Evaluate password strength live
  const passEval = evaluatePasswordStrength(password);

  // Resend Countdown Timer
  useEffect(() => {
    let timer: any;
    if (showOtpModal && otpCountdown > 0) {
      timer = setInterval(() => {
        setOtpCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [showOtpModal, otpCountdown]);

  const handleDigitChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...digits];
    newDigits[index] = value.slice(-1);
    setDigits(newDigits);
    const combined = newDigits.join('');
    setUserOtpInput(combined);

    if (value && index < 5) {
      digitRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      digitRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim().replace(/\D/g, '').slice(0, 6);
    if (pastedData) {
      const newDigits = Array(6).fill('');
      for (let i = 0; i < pastedData.length; i++) {
        newDigits[i] = pastedData[i];
      }
      setDigits(newDigits);
      setUserOtpInput(pastedData);
      if (pastedData.length === 6) {
        digitRefs.current[5]?.focus();
      }
    }
  };

  const handleTriggerOtp = async () => {
    const cleanedPhone = phone.trim().replace(/\s+/g, '');
    if (!cleanedPhone || cleanedPhone.length < 8) {
      alert('Please enter a valid phone number with country code (e.g., +91 98765 43210) before triggering OTP verification.');
      return;
    }

    setIsSendingOtp(true);
    setOtpError('');
    setOtpSuccessMsg('');

    const res = await sendMobileOtp(cleanedPhone);
    setIsSendingOtp(false);

    if (res.success) {
      setOtpSuccessMsg(res.message);
      setOtpCountdown(60);
      setDigits(['', '', '', '', '', '']);
      setUserOtpInput('');
      setShowOtpModal(true);
    } else {
      setOtpError(res.error || res.message || 'Failed to send SMS OTP via MSG91.');
      setShowOtpModal(true);
    }
  };

  const handleResendOtp = async () => {
    if (otpCountdown > 0 || isSendingOtp) return;
    await handleTriggerOtp();
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const codeToVerify = userOtpInput.trim() || digits.join('').trim();
    if (codeToVerify.length < 4) {
      setOtpError('Please enter the complete OTP code received via SMS.');
      return;
    }

    setIsVerifyingOtp(true);
    setOtpError('');
    setOtpSuccessMsg('');

    const res = await verifyMobileOtp(phone, codeToVerify);
    setIsVerifyingOtp(false);

    if (res.success && (res.phone_verified || res.message)) {
      setIsMobileVerified(true);
      setOtpSuccessMsg('Mobile phone verified successfully via MSG91!');
      setTimeout(() => {
        setShowOtpModal(false);
      }, 1200);
    } else {
      setOtpError(res.error || res.message || 'Invalid MSG91 OTP code provided.');
    }
  };

  const handleFileAttach = (type: string, name: string) => {
    const scanResult = simulateVirusScan(name, 2048500);
    if (type === 'degree') setDegreeFileName(name);
    if (type === 'regCert') setRegCertFileName(name);
    if (type === 'govtId') setGovtIdFileName(name);

    setScanBadges(prev => ({
      ...prev,
      [type]: scanResult.status === 'CLEAN' ? 'Scanned by AyurNexus Shield: CLEAN ✓' : 'Threat Flagged!'
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMobileVerified) {
      alert('Please complete mandatory Mobile Phone OTP verification before submitting.');
      handleTriggerOtp();
      return;
    }
    if (!confirmedTrueInfo) {
      alert('Please confirm that all submitted medical credentials are true and accurate.');
      return;
    }

    try {
      registerDoctor({
        fullName: fullName.startsWith('Dr.') ? fullName : `Dr. ${fullName}`,
        email,
        phone,
        country,
        state,
        qualification,
        registrationNumber,
        medicalCouncil,
        experienceYears: Number(experienceYears) || 0,
        specialization,
        hospitalClinic,
        degreeCertUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800',
        registrationCertUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800',
        govtIdUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800',
        avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
        bio: `${qualification} in ${specialization} with ${experienceYears} years of clinical experience in ${state}, ${country}.`
      }, inviteCode);

      setFormSubmitted(true);
    } catch (err: any) {
      alert(err.message || 'Registration failed.');
    }
  };

  if (formSubmitted) {
    return (
      <div className="min-h-[80vh] bg-[#FAF8F5] py-12 px-4 flex items-center justify-center">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-[#E8E2D8] shadow-xl p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto border border-amber-300">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider">
              Verification Status: Pending
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#1C1917]">Registration Submitted Successfully</h2>
            <p className="text-xs text-[#57534E] leading-relaxed max-w-md mx-auto">
              Thank you, <span className="font-bold text-[#1C1917]">{fullName}</span>. Your degree certificates and Medical Council registration ({registrationNumber}) have been received by the AyurNexus verification team.
            </p>
          </div>

          <div className="bg-[#FAF8F5] p-4 rounded-xl border border-[#E8E2D8] text-left text-xs space-y-2">
            <div className="font-bold text-[#1C1917] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-600" /> What Happens Next?
            </div>
            <ul className="list-disc list-inside text-[#57534E] space-y-1">
              <li>Admin verifies license details with <span className="font-semibold">{medicalCouncil}</span>.</li>
              <li>Approval turnaround is typically within 12–24 business hours.</li>
              <li>You can navigate your Doctor Dashboard now, but case publishing remains locked until approved.</li>
            </ul>
          </div>

          <div className="pt-2 flex gap-3">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="w-full py-3 rounded-xl bg-[#064E3B] text-white font-semibold text-xs hover:bg-[#047857] shadow-md transition"
            >
              Go to Doctor Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8 space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#064E3B]/10 border border-[#064E3B]/20 text-[#064E3B] text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#047857]" />
            <span>Strict Practitioner Verification</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-[#1C1917]">Doctor Registration</h1>
          <p className="text-xs text-[#78716C] max-w-xl mx-auto">
            AyurNexus is an exclusive repository. Please submit your official medical council registration and degree certificates to request publishing credentials.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl border border-[#E8E2D8] shadow-lg p-6 sm:p-10">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Section 1: Basic Identity */}
            <div className="space-y-4">
              <h3 className="font-serif text-base font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8] flex items-center gap-2">
                <User className="w-4 h-4 text-[#064E3B]" />
                <span>1. Practitioner Identity</span>
              </h3>

              {systemConfig.betaRegistrationMode === 'INVITE_ONLY' && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-1">
                  <label className="block text-xs font-bold text-amber-950 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-amber-600" /> Private Beta Invite Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                    placeholder="e.g. BETA-AYUR-2026 or NEXUS-CLINICAL-77"
                    className="w-full px-3 py-2 rounded-xl border border-amber-300 text-xs font-mono font-bold text-amber-900 focus:ring-2 focus:ring-amber-500 outline-none bg-white"
                  />
                  <p className="text-[10px] text-amber-800">
                    AyurNexus is currently in Private Beta. Please enter your invitation code provided by the platform owner.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Full Name (with Title)*</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Dr. Ananya Vaidya"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Official Email Address*</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@hospital.org"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[#1C1917]">Phone Number (Mobile OTP)*</label>
                    {isMobileVerified ? (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-300 flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-600" /> Phone Verified ✓
                      </span>
                    ) : (
                      <span className="text-[10px] bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded-full border border-amber-200">
                        Unverified
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      required
                      value={phone}
                      disabled={isMobileVerified}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setIsMobileVerified(false);
                      }}
                      placeholder="+91 98765 43210"
                      className={`w-full px-3 py-2.5 rounded-xl border text-xs outline-none transition ${
                        isMobileVerified 
                          ? 'bg-emerald-50/50 border-emerald-300 text-emerald-950 font-medium' 
                          : 'bg-[#FAF8F5] border-[#E8E2D8] focus:ring-2 focus:ring-[#064E3B]'
                      }`}
                    />
                    {!isMobileVerified ? (
                      <button
                        type="button"
                        onClick={handleTriggerOtp}
                        disabled={isSendingOtp}
                        className="px-3.5 py-2.5 bg-[#064E3B] hover:bg-[#047857] text-white text-xs font-semibold rounded-xl shrink-0 shadow-xs transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        {isSendingOtp ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>Send OTP</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileVerified(false);
                          setShowOtpModal(true);
                        }}
                        className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl shrink-0 transition cursor-pointer"
                      >
                        Change Number
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Account Password*</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars (Upper, Lower, Number)"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                  {password && (
                    <div className="mt-1.5 space-y-1">
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all ${
                            passEval.score >= 80 ? 'bg-emerald-600' : passEval.score >= 50 ? 'bg-amber-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${passEval.score}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-500">
                        Strength: {passEval.score}% ({passEval.isValid ? 'Strong ✅' : 'Requires uppercase, lowercase & numbers'})
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Country*</label>
                  <input
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="India"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">State / Province*</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Maharashtra"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Medical Qualifications */}
            <div className="space-y-4">
              <h3 className="font-serif text-base font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8] flex items-center gap-2">
                <Award className="w-4 h-4 text-[#D4AF37]" />
                <span>2. Academic & Medical Credentials</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Primary Qualification*</label>
                  <select
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value as QualificationType)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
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
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Medical Registration Number*</label>
                  <input
                    type="text"
                    required
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    placeholder="e.g., I-67849-A"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">State / National Medical Council*</label>
                  <input
                    type="text"
                    required
                    value={medicalCouncil}
                    onChange={(e) => setMedicalCouncil(e.target.value)}
                    placeholder="e.g., Maharashtra Council of Indian Medicine (MCIM)"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Years of Clinical Experience (Optional)</label>
                  <input
                    type="number"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    placeholder="12"
                    min={0}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Specialization (Optional)</label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="Kayachikitsa / Panchakarma / Shalya"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Hospital / Clinic Affiliation (Optional)</label>
                  <input
                    type="text"
                    value={hospitalClinic}
                    onChange={(e) => setHospitalClinic(e.target.value)}
                    placeholder="Sanjeevani Ayurvedic Center, Pune"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Document Uploads */}
            <div className="space-y-4">
              <h3 className="font-serif text-base font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#064E3B]" />
                  <span>3. Verification Document Uploads</span>
                </div>
                <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                  <Shield className="w-3 h-3 text-emerald-600" /> Malware Threat Scan Active
                </span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Degree Cert */}
                <div className="p-4 rounded-xl border-2 border-dashed border-[#E8E2D8] bg-[#FAF8F5] text-center space-y-2 hover:border-[#064E3B] transition">
                  <Upload className="w-6 h-6 text-[#064E3B] mx-auto" />
                  <p className="text-xs font-bold text-[#1C1917]">Degree Certificate*</p>
                  <p className="text-[10px] text-[#78716C]">BAMS / MD Degree PDF/Image</p>
                  <button
                    type="button"
                    onClick={() => handleFileAttach('degree', 'BAMS_Degree_Certificate.pdf')}
                    className="px-3 py-1 rounded bg-[#E8E2D8] text-[10px] font-semibold text-[#1C1917] hover:bg-[#064E3B] hover:text-white transition"
                  >
                    {degreeFileName ? degreeFileName : 'Attach File'}
                  </button>
                  {scanBadges.degree && (
                    <div className="text-[9px] text-emerald-700 font-bold bg-emerald-50 p-1 rounded border border-emerald-200">
                      {scanBadges.degree}
                    </div>
                  )}
                </div>

                {/* Registration Cert */}
                <div className="p-4 rounded-xl border-2 border-dashed border-[#E8E2D8] bg-[#FAF8F5] text-center space-y-2 hover:border-[#064E3B] transition">
                  <Upload className="w-6 h-6 text-[#D4AF37] mx-auto" />
                  <p className="text-xs font-bold text-[#1C1917]">Registration Cert*</p>
                  <p className="text-[10px] text-[#78716C]">Medical Council License</p>
                  <button
                    type="button"
                    onClick={() => handleFileAttach('regCert', 'MCIM_Registration_License.pdf')}
                    className="px-3 py-1 rounded bg-[#E8E2D8] text-[10px] font-semibold text-[#1C1917] hover:bg-[#064E3B] hover:text-white transition"
                  >
                    {regCertFileName ? regCertFileName : 'Attach File'}
                  </button>
                  {scanBadges.regCert && (
                    <div className="text-[9px] text-emerald-700 font-bold bg-emerald-50 p-1 rounded border border-emerald-200">
                      {scanBadges.regCert}
                    </div>
                  )}
                </div>

                {/* Govt ID */}
                <div className="p-4 rounded-xl border-2 border-dashed border-[#E8E2D8] bg-[#FAF8F5] text-center space-y-2 hover:border-[#064E3B] transition">
                  <Upload className="w-6 h-6 text-[#064E3B] mx-auto" />
                  <p className="text-xs font-bold text-[#1C1917]">Government ID*</p>
                  <p className="text-[10px] text-[#78716C]">Passport / National ID</p>
                  <button
                    type="button"
                    onClick={() => handleFileAttach('govtId', 'National_ID_Proof.pdf')}
                    className="px-3 py-1 rounded bg-[#E8E2D8] text-[10px] font-semibold text-[#1C1917] hover:bg-[#064E3B] hover:text-white transition"
                  >
                    {govtIdFileName ? govtIdFileName : 'Attach File'}
                  </button>
                  {scanBadges.govtId && (
                    <div className="text-[9px] text-emerald-700 font-bold bg-emerald-50 p-1 rounded border border-emerald-200">
                      {scanBadges.govtId}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Checkbox Confirmation */}
            <div className="p-4 rounded-xl bg-[#F4F0EA] border border-[#E8E2D8] space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={confirmedTrueInfo}
                  onChange={(e) => setConfirmedTrueInfo(e.target.checked)}
                  className="mt-0.5 rounded border-[#E8E2D8] text-[#064E3B] focus:ring-[#064E3B]"
                />
                <span className="text-xs text-[#1C1917] font-medium leading-relaxed">
                  I solemnly confirm that all submitted information and attached medical council certificates are true, current, and authentic. I agree to abide by the AyurNexus Practitioner Code of Ethics.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-[#064E3B] text-white font-bold text-sm hover:bg-[#047857] shadow-md transition flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
              <span>Submit Registration for Admin Verification</span>
            </button>

          </form>
        </div>

      </div>

      {/* OTP Verification Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl border border-emerald-100 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-slate-900 text-base">Practitioner Phone Authentication</h3>
                  <p className="text-[10px] text-slate-500 font-medium">Backend Auth Provider SMS Connection</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowOtpModal(false)} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* Destination Info */}
            <div className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center justify-between text-slate-700">
                <span>Verification SMS target:</span>
                <strong className="font-mono text-slate-900 font-bold">{phone}</strong>
              </div>
              <p className="text-[10px] text-slate-500">Enter the 6-digit verification code sent to your mobile phone to complete practitioner verification.</p>
            </div>

            {/* MSG91 Gateway Info */}
            <div className="p-3 bg-emerald-50 text-emerald-900 rounded-xl text-xs border border-emerald-200 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" /> MSG91 OTP Gateway
                </div>
                <div className="text-xs font-medium text-emerald-900">
                  Official Server-Side OTP Verification
                </div>
              </div>
              <span className="text-[10px] bg-emerald-200/80 text-emerald-900 font-bold px-2 py-0.5 rounded-full">
                Secure API
              </span>
            </div>

            {/* Error & Success Feedback Banners */}
            {otpError && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{otpError}</span>
              </div>
            )}

            {otpSuccessMsg && (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span className="font-medium">{otpSuccessMsg}</span>
              </div>
            )}

            {/* OTP Form */}
            <form onSubmit={handleVerifyOtpSubmit} className="space-y-5">
              
              {/* 6-Digit PIN Boxes */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-700 text-center">
                  Enter 6-Digit SMS Code
                </label>
                <div className="flex justify-between gap-1.5" onPaste={handlePaste}>
                  {digits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (digitRefs.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                      className={`w-11 h-12 text-center text-lg font-mono font-bold rounded-xl border outline-none transition ${
                        digit 
                          ? 'border-emerald-600 bg-emerald-50/30 text-emerald-950 ring-1 ring-emerald-600' 
                          : 'border-slate-200 bg-slate-50 focus:border-emerald-700 focus:bg-white focus:ring-2 focus:ring-emerald-700/20'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Verify Action Button */}
              <button
                type="submit"
                disabled={isVerifyingOtp}
                className="w-full py-3.5 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {isVerifyingOtp ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Verifying Code...</span>
                  </>
                ) : isMobileVerified ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Phone Verified ✓</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-200" />
                    <span>Verify Phone Number</span>
                  </>
                )}
              </button>

              {/* Resend OTP with Countdown Timer */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Didn't receive SMS?</span>
                {otpCountdown > 0 ? (
                  <span className="text-slate-500 font-mono text-[11px] bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                    Resend in <strong className="text-slate-900">{otpCountdown}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isSendingOtp}
                    className="text-emerald-800 font-bold hover:underline flex items-center gap-1.5 transition text-xs cursor-pointer"
                  >
                    {isSendingOtp ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    <span>Resend OTP Code</span>
                  </button>
                )}
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

