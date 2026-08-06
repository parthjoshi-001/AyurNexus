import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../lib/firebaseConfig';

export const LoginForm: React.FC = () => {
  const { loginUser, setActiveTab, requestPasswordReset, resetPasswordWithToken, addAuditLog } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStep, setResetStep] = useState<'REQUEST' | 'ENTER_CODE' | 'SUCCESS'>('REQUEST');
  const [resetCode, setResetCode] = useState('');
  const [newPass, setNewPass] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetCooldown, setResetCooldown] = useState(0);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    if (resetCooldown <= 0) return;
    const t = setTimeout(() => setResetCooldown(prev => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [resetCooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (failedAttempts >= 5) {
      setErrorMessage('Account locked due to 5 consecutive failed login attempts. Please wait 15 minutes or use Password Reset.');
      addAuditLog('ACCOUNT_LOCKOUT_TRIGGERED', 'SECURITY', 'CRITICAL', `Max login failures reached for ${email}`);
      return;
    }

    if (!email || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    try {
      // 1. HARD SECURITY: Verify credentials against the Firebase Authentication Database
      await signInWithEmailAndPassword(auth, email, password);

      // 2. If Firebase approves the password, authorize the local session
      const success = loginUser(email, 'doctor');
      
      if (!success) {
        setErrorMessage('Authentication successful, but practitioner profile is missing or pending verification.');
      }
    } catch (err: any) {
      // If Firebase rejects the password or email, it immediately drops here
      setFailedAttempts(prev => prev + 1);
      setErrorMessage(`Invalid email or password (${5 - (failedAttempts + 1)} attempts remaining)`);
      addAuditLog('FAILED_LOGIN_ATTEMPT', 'SECURITY', 'WARN', `Failed login attempt for ${email}`);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    if (!resetEmail) {
      setResetError('Please enter your medical email address.');
      return;
    }
    if (resetCooldown > 0) {
      setResetError(`Please wait ${resetCooldown}s before requesting another reset code.`);
      return;
    }
    setIsResetting(true);
    const res = await requestPasswordReset(resetEmail);
    setIsResetting(false);
    if (res.success) {
      setResetCooldown(60);
      setResetStep('ENTER_CODE');
    } else {
      setResetError('Unable to process request. Please try again.');
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetCode || resetCode.trim().length < 6) {
      setResetError('Please enter the 6-digit reset code sent to your email.');
      return;
    }
    if (newPass.length < 8) {
      setResetError('New password must be at least 8 characters long.');
      return;
    }
    setIsResetting(true);
    const success = await resetPasswordWithToken(resetEmail, resetCode.trim(), newPass);
    setIsResetting(false);
    if (success) {
      setResetStep('SUCCESS');
    } else {
      setResetError('Invalid or expired reset code. Please request a new one.');
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#F8F9FA] py-16 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#EAEAEA] shadow-sm p-8 space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#333333]">Doctor Portal Login</h2>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#333333] mb-1.5">Medical Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="doctor@hospital.org"
              required
              className="w-full px-4 py-3 rounded-xl border border-[#EAEAEA] text-xs text-[#333333] focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none bg-white placeholder-slate-400"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-[#333333]">Password</label>
              <button
                type="button"
                onClick={() => {
                  setResetEmail(email);
                  setResetStep('REQUEST');
                  setShowForgotModal(true);
                }}
                className="text-xs text-[#666666] font-medium hover:text-[#333333] cursor-pointer transition"
              >
                Forgot Password?
              </button>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-4 py-3 rounded-xl border border-[#EAEAEA] text-xs text-[#333333] focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none bg-white placeholder-slate-400"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#333333] text-white font-semibold text-xs hover:bg-[#1A1A1A] transition shadow-xs cursor-pointer"
          >
            Login to Repository
          </button>
        </form>

        {/* Simple Unboxed Text Link */}
        <div className="text-center pt-4 border-t border-[#EAEAEA]">
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className="text-xs text-[#666666] hover:text-[#333333] font-medium cursor-pointer transition"
          >
            Not registered? Apply for Verification.
          </button>
        </div>

      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl border border-[#EAEAEA] space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-[#EAEAEA]">
              <h3 className="font-bold text-[#333333] text-sm">Secure Password Recovery</h3>
              <button 
                onClick={() => setShowForgotModal(false)}
                className="text-[#888888] hover:text-[#333333] text-sm font-bold cursor-pointer"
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
                <p className="text-xs text-[#666666] leading-relaxed">
                  Enter your registered medical email address to receive a verification reset code.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">Email Address</label>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="doctor@ayurnexus.org"
                    required
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs outline-none focus:border-[#333333] bg-white text-[#333333]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isResetting || resetCooldown > 0}
                  className="w-full py-3 bg-[#333333] hover:bg-[#1A1A1A] disabled:opacity-60 text-white rounded-xl text-xs font-semibold cursor-pointer transition"
                >
                  {isResetting ? 'Processing...' : resetCooldown > 0 ? `Resend in ${resetCooldown}s` : 'Dispatch Reset Code'}
                </button>
              </form>
            )}

            {resetStep === 'ENTER_CODE' && (
              <form onSubmit={handleConfirmReset} className="space-y-4">
                <div className="p-3 bg-slate-50 text-[#333333] rounded-xl text-xs border border-[#EAEAEA]">
                  Reset code sent to <strong>{resetEmail}</strong>!
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">Enter 6-Digit Code</label>
                  <input
                    type="text"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="XXXXXX"
                    required
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs font-mono text-center tracking-widest outline-none focus:border-[#333333] bg-white text-[#333333]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Min 8 characters"
                    required
                    className="w-full p-3 rounded-xl border border-[#EAEAEA] text-xs outline-none focus:border-[#333333] bg-white text-[#333333]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isResetting}
                  className="w-full py-3 bg-[#333333] hover:bg-[#1A1A1A] disabled:opacity-60 text-white rounded-xl text-xs font-semibold cursor-pointer transition"
                >
                  {isResetting ? 'Verifying...' : 'Update Password'}
                </button>
              </form>
            )}

            {resetStep === 'SUCCESS' && (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-[#333333] text-sm">Password Updated Successfully</h4>
                <p className="text-xs text-[#666666]">Your account credentials have been updated. You can now login with your new password.</p>
                <button
                  onClick={() => setShowForgotModal(false)}
                  className="px-6 py-2.5 bg-[#333333] text-white text-xs font-semibold rounded-xl cursor-pointer transition hover:bg-[#1A1A1A]"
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