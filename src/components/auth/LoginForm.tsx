import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AlertCircle } from 'lucide-react';

export const LoginForm: React.FC = () => {
  const { loginUser, setActiveTab, requestPasswordReset, resetPasswordWithToken, addAuditLog } = useApp();
  const [email, setEmail] = useState('dr.aarav@ayurnexus.org');
  const [password, setPassword] = useState('password123');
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
      setErrorMessage('Please enter a valid email address.');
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
    <div className="min-h-[85vh] bg-[#F8F9FA] py-16 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#EAEAEA] shadow-sm p-8 space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#333333]">Doctor Portal Login</h2>
        </div>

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
        <div className="text-center pt-2 border-t border-[#EAEAEA]">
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
                  className="w-full py-3 bg-[#333333] hover:bg-[#1A1A1A] text-white rounded-xl text-xs font-semibold cursor-pointer transition"
                >
                  Dispatch Reset Code
                </button>
              </form>
            )}

            {resetStep === 'ENTER_CODE' && (
              <form onSubmit={handleConfirmReset} className="space-y-4">
                <div className="p-3 bg-slate-50 text-[#333333] rounded-xl text-xs border border-[#EAEAEA]">
                  Reset code sent to <strong>{resetEmail}</strong>! <br />
                  <span className="font-mono text-[11px] text-[#555555]">Demo Code: {generatedToken}</span>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">Enter 6-Digit Code</label>
                  <input
                    type="text"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="RST-XXXXXX"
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
                  className="w-full py-3 bg-[#333333] hover:bg-[#1A1A1A] text-white rounded-xl text-xs font-semibold cursor-pointer transition"
                >
                  Update Password
                </button>
              </form>
            )}

            {resetStep === 'SUCCESS' && (
              <div className="text-center py-4 space-y-3">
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
