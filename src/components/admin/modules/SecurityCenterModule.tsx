import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Lock, 
  ShieldCheck, 
  ShieldAlert, 
  KeyRound, 
  Clock, 
  Smartphone, 
  Save, 
  CheckCircle2, 
  Eye, 
  AlertOctagon,
  Shield,
  Zap
} from 'lucide-react';

export const SecurityCenterModule: React.FC = () => {
  const { securityConfig, updateSecurityConfig, addAuditLog } = useApp();

  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState(securityConfig?.sessionTimeoutMinutes || 15);
  const [maxFailedLogins, setMaxFailedLogins] = useState(securityConfig?.maxFailedLoginsBeforeLock || 5);
  const [lockoutDurationMinutes, setLockoutDurationMinutes] = useState(securityConfig?.lockoutDurationMinutes || 15);
  const [requireMobileOtp, setRequireMobileOtp] = useState(securityConfig?.requireMobileOtpForDoctorSignup ?? true);
  const [enableAttachmentVirusScan, setEnableAttachmentVirusScan] = useState(securityConfig?.requireVirusScanOnAttachments ?? true);

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    updateSecurityConfig({
      sessionTimeoutMinutes,
      maxFailedLoginsBeforeLock: maxFailedLogins,
      lockoutDurationMinutes,
      requireMobileOtpForDoctorSignup: requireMobileOtp,
      requireVirusScanOnAttachments: enableAttachmentVirusScan,
      csrfProtectionEnabled: true,
      sqlInjectionProtectionEnabled: true
    });

    addAuditLog('SECURITY_POLICY_UPDATED', 'SECURITY', 'CRITICAL', 'Updated platform security posture & inactivity timeout rules.');
    alert('Security Center policies updated live across all active node sessions!');
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-800" />
            Enterprise Security Center & Threat Protection Posture
          </h2>
          <p className="text-xs text-slate-500">
            Configure inactivity session locks, account lockout limits, mobile SMS OTP multi-factor rules, and attachment malware shields.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-100 text-emerald-900 text-xs font-bold rounded-xl border border-emerald-200 flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-emerald-700" /> Security Score: 98/100
          </span>
        </div>
      </div>

      <form onSubmit={handleSaveSecurity} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <Clock className="w-4 h-4 text-emerald-700" /> Session Inactivity Timeout
            </div>
            <p className="text-[11px] text-slate-500">
              Automatically pops up countdown warning and logs out idle practitioner portal tabs.
            </p>
            <div className="pt-2">
              <select
                value={sessionTimeoutMinutes}
                onChange={(e) => setSessionTimeoutMinutes(Number(e.target.value))}
                className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs font-bold font-mono outline-none focus:border-emerald-700"
              >
                <option value={5}>5 Minutes (Strict Clinical)</option>
                <option value={15}>15 Minutes (Standard Medical Board)</option>
                <option value={30}>30 Minutes (Extended Research Session)</option>
                <option value={60}>60 Minutes (Max Timeout)</option>
              </select>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <AlertOctagon className="w-4 h-4 text-amber-600" /> Max Failed Login Lockout
            </div>
            <p className="text-[11px] text-slate-500">
              Locks practitioner account after consecutive invalid password attempts.
            </p>
            <div className="pt-2">
              <select
                value={maxFailedLogins}
                onChange={(e) => setMaxFailedLogins(Number(e.target.value))}
                className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs font-bold font-mono outline-none focus:border-emerald-700"
              >
                <option value={3}>3 Attempts (High Alert)</option>
                <option value={5}>5 Attempts (Recommended)</option>
                <option value={10}>10 Attempts (Relaxed)</option>
              </select>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <Smartphone className="w-4 h-4 text-indigo-700" /> Mobile OTP Multi-Factor
            </div>
            <p className="text-[11px] text-slate-500">
              Requires 6-digit SMS OTP verification during doctor onboarding registration.
            </p>
            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Enforce Phone OTP</span>
              <input
                type="checkbox"
                checked={requireMobileOtp}
                onChange={(e) => setRequireMobileOtp(e.target.checked)}
                className="w-5 h-5 accent-emerald-800 rounded cursor-pointer"
              />
            </div>
          </div>

        </div>

        <button
          type="submit"
          className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          Update Security Policies Live
        </button>

      </form>

    </div>
  );
};
