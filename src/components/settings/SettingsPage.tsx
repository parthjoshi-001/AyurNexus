import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User, Lock, Bell, Shield, LogOut, CheckCircle2 } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { currentUser, logout, setActiveTab, toggle2FA } = useApp();

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        
        <div className="bg-white p-6 rounded-2xl border border-[#E8E2D8] shadow-sm">
          <h1 className="font-serif text-2xl font-bold text-[#1C1917]">Account Settings</h1>
          <p className="text-xs text-[#78716C] mt-0.5">Manage practitioner profile details, security, and notification preferences.</p>
        </div>

        {savedSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Settings updated successfully.</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 sm:p-8 shadow-sm space-y-8">
          
          <form onSubmit={handleSave} className="space-y-6">
            <div className="space-y-4">
              <h3 className="font-serif text-base font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8] flex items-center gap-2">
                <User className="w-4 h-4 text-[#064E3B]" />
                <span>Practitioner Profile Details</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Full Name</label>
                  <input
                    type="text"
                    defaultValue={currentUser?.fullName || ''}
                    className="w-full p-2.5 rounded-xl border border-[#E8E2D8] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Official Email</label>
                  <input
                    type="email"
                    defaultValue={currentUser?.email || ''}
                    className="w-full p-2.5 rounded-xl border border-[#E8E2D8] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Medical Registration Number</label>
                  <input
                    type="text"
                    disabled
                    defaultValue={currentUser?.registrationNumber || ''}
                    className="w-full p-2.5 rounded-xl border border-[#E8E2D8] text-[#78716C] bg-[#E8E2D8]/50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Medical Council</label>
                  <input
                    type="text"
                    disabled
                    defaultValue={currentUser?.medicalCouncil || ''}
                    className="w-full p-2.5 rounded-xl border border-[#E8E2D8] text-[#78716C] bg-[#E8E2D8]/50"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-[#E8E2D8]">
              <h3 className="font-serif text-base font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8] flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#D4AF37]" />
                  <span>Security & Two-Factor Authentication (2FA)</span>
                </span>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                  currentUser?.is2FAEnabled
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}>
                  {currentUser?.is2FAEnabled ? '2FA Active' : '2FA Disabled'}
                </span>
              </h3>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900">Authenticator App / Mobile SMS 2FA</div>
                    <div className="text-[11px] text-slate-500">Require 6-digit TOTP code during practitioner login</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (currentUser) {
                        const targetEnabled = !currentUser.is2FAEnabled;
                        toggle2FA(currentUser.id, targetEnabled, 'AUTHENTICATOR');
                        alert(`Two-Factor Authentication (2FA) is now ${targetEnabled ? 'ENABLED' : 'DISABLED'} for your account.`);
                      }
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
                      currentUser?.is2FAEnabled
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'bg-[#064E3B] hover:bg-[#047857] text-white'
                    }`}
                  >
                    {currentUser?.is2FAEnabled ? 'Disable 2FA' : 'Enable 2FA (TOTP)'}
                  </button>
                </div>

                {currentUser?.is2FAEnabled && (
                  <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-2 text-xs">
                    <div className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-emerald-700" /> TOTP Authenticator Key Configured
                    </div>
                    <p className="text-[11px] text-slate-600 font-mono bg-slate-100 p-2 rounded-lg">
                      Secret Key: AYUR-NEXUS-TOTP-9988-7766-2026
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Compatible with Google Authenticator, Authy, and Microsoft Authenticator.
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Current Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full p-2.5 rounded-xl border border-[#E8E2D8] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">New Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full p-2.5 rounded-xl border border-[#E8E2D8] outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#E8E2D8]">
              <button
                type="button"
                onClick={logout}
                className="px-4 py-2.5 rounded-xl bg-red-50 text-red-700 font-bold text-xs hover:bg-red-100 flex items-center gap-1.5 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout Session</span>
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#064E3B] text-white font-bold text-xs hover:bg-[#047857] shadow-sm transition"
              >
                Save Changes
              </button>
            </div>
          </form>

        </div>

      </div>
    </div>
  );
};
