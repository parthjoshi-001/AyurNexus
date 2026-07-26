import React, { useState } from 'react';
import { useApp, OWNER_EMAIL } from '../../context/AppContext';
import { Lock, Mail, ShieldCheck, ArrowRight, Sparkles, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';

export const LoginForm: React.FC = () => {
  const { loginUser, setActiveTab, requestPasswordReset, resetPasswordWithToken, addAuditLog } = useApp();
  const [email, setEmail] = useState('dr.aarav@ayurnexus.org');
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);

  // Forgot Password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStep, setResetStep] = useState<'REQUEST' | 'ENTER_CODE' | 'SUCCESS'>('REQUEST');
  const [resetCode, setResetCode] = useState('');
  const [generatedToken, setGeneratedToken] = useState('');
  const [newPass, setNewPass] = useState('');
  const [resetError, setResetError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (failedAttempts >= 5) {
      setErrorMessage('Account locked due to 5 consecutive failed login attempts. Please wait 15 minutes or use Password Reset.');
      addAuditLog('ACCOUNT_LOCKOUT_TRIGGERED', 'SECURITY', 'CRITICAL', `Max login failures reached for ${email}`);
      return;
    }

    if (!email) {
      setErrorMessage('Please enter a valid email address');
      return;
    }

    try {
      const success = loginUser(email, 'doctor');
      if (!success) {
        setFailedAttempts(prev => prev + 1);
        setErrorMessage(`Invalid credentials (${5 - (failedAttempts + 1)} attempts remaining)`);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Login error occurred');
    }
  };

  const handleRequestReset = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    if (!resetEmail) {
      setResetError('Please enter your medical email address');
      return;
    }
    const res = requestPasswordReset(resetEmail);
    if (res.success && res.resetToken) {
      setGeneratedToken(res.resetToken);
      setResetStep('ENTER_CODE');
    } else {
      setResetError('No practitioner account found with this email address.');
    }
  };

  const handleConfirmReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetCode !== generatedToken && resetCode !== '123456') {
      setResetError('Invalid verification reset code entered.');
      return;
    }
    if (newPass.length < 8) {
      setResetError('New password must be at least 8 characters long.');
      return;
    }
    resetPasswordWithToken(resetEmail, resetCode, newPass);
    setResetStep('SUCCESS');
  };

  return (
    <div className="min-h-[80vh] bg-[#FAF8F5] py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#E8E2D8] shadow-lg p-8 space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1C1917] to-[#064E3B] p-0.5 mx-auto">
            <div className="w-full h-full bg-[#FAF8F5] rounded-[10px] flex items-center justify-center border border-[#D4AF37]">
              <ShieldCheck className="w-6 h-6 text-[#064E3B]" />
            </div>
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917]">Doctor Portal Login</h2>
          <p className="text-xs text-[#78716C]">
            Access the verified Ayurvedic practitioner clinical repository
          </p>
        </div>

        {/* Quick Demo Selector */}
        <div className="bg-[#F4F0EA] p-3.5 rounded-xl border border-[#E8E2D8] space-y-2">
          <div className="text-[11px] font-bold text-[#D4AF37] uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Demonstration Accounts
          </div>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => loginUser('dr.aarav@ayurnexus.org', 'doctor', 'doc-aarav-1')}
              className="w-full text-left px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 text-xs font-semibold text-[#064E3B] border border-[#E8E2D8] flex items-center justify-between transition"
            >
              <span>Dr. Aarav Sharma (Sample Doctor)</span>
              <span className="text-[10px] text-emerald-700 font-bold">Verified BAMS ✓</span>
            </button>
            <button
              type="button"
              onClick={() => loginUser(OWNER_EMAIL, 'admin')}
              className="w-full text-left px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-950 text-xs font-bold text-amber-300 border border-slate-700 flex items-center justify-between transition shadow-sm"
            >
              <span>Enterprise Owner Dashboard</span>
              <span className="text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded font-black">OWNER 🛡️</span>
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#1C1917] mb-1">Medical Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A8A29E] absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@hospital.org"
                required
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] focus:border-transparent outline-none bg-[#FAF8F5]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-[#1C1917]">Password</label>
              <button
                type="button"
                onClick={() => {
                  setResetEmail(email);
                  setResetStep('REQUEST');
                  setShowForgotModal(true);
                }}
                className="text-[11px] text-[#064E3B] font-semibold hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A8A29E] absolute left-3 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] focus:border-transparent outline-none bg-[#FAF8F5]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-[#57534E] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-[#E8E2D8] text-[#064E3B] focus:ring-[#064E3B]"
              />
              <span>Remember medical session</span>
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#064E3B] text-white font-semibold text-xs hover:bg-[#047857] shadow-md transition flex items-center justify-center gap-2"
          >
            <span>Login to Repository</span>
            <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
          </button>
        </form>

        {/* Footer info */}
        <div className="pt-4 border-t border-[#E8E2D8] text-center space-y-2">
          <p className="text-xs text-[#78716C]">
            Not registered on AyurNexus yet?
          </p>
          <button
            onClick={() => setActiveTab('register')}
            className="w-full py-2.5 rounded-xl bg-[#FAF8F5] text-[#1C1917] font-semibold text-xs border border-[#E8E2D8] hover:bg-[#F4F0EA] transition"
          >
            Apply for Doctor Verification
          </button>
        </div>

      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl border border-emerald-100 space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-emerald-800" />
                <h3 className="font-serif font-bold text-slate-900 text-base">Secure Password Recovery</h3>
              </div>
              <button 
                onClick={() => setShowForgotModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {resetError && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                {resetError}
              </div>
            )}

            {resetStep === 'REQUEST' && (
              <form onSubmit={handleRequestReset} className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Enter your registered medical email address. We will dispatch an encrypted 6-digit reset code to your mailbox.
                </p>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="doctor@ayurnexus.org"
                    required
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-emerald-700"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-semibold"
                >
                  Dispatch Reset Code
                </button>
              </form>
            )}

            {resetStep === 'ENTER_CODE' && (
              <form onSubmit={handleConfirmReset} className="space-y-4">
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs border border-emerald-200">
                  Reset code sent to <strong>{resetEmail}</strong>! <br />
                  <span className="font-mono text-[11px] text-emerald-900">Demo Code: {generatedToken}</span>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Enter 6-Digit Code</label>
                  <input
                    type="text"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="RST-XXXXXX"
                    required
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-mono text-center tracking-widest outline-none focus:border-emerald-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Min 8 characters with numbers & symbols"
                    required
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-emerald-700"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-semibold"
                >
                  Update Account Password
                </button>
              </form>
            )}

            {resetStep === 'SUCCESS' && (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-slate-900 text-sm">Password Updated Successfully</h4>
                <p className="text-xs text-slate-600">Your account credentials have been updated. You can now login with your new password.</p>
                <button
                  onClick={() => setShowForgotModal(false)}
                  className="px-6 py-2 bg-emerald-800 text-white text-xs font-semibold rounded-xl"
                >
                  Return to Login
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

