import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../../../lib/firebaseConfig';
import { 
  SlidersHorizontal, 
  Save, 
  Globe, 
  Mail, 
  Phone, 
  MapPin, 
  CheckCircle2, 
  Building,
  Sparkles,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

export const PlatformSettingsModule: React.FC = () => {
  const { systemConfig, updateSystemConfig, addAuditLog, generateInviteCode } = useApp();

  const [platformName, setPlatformName] = useState(systemConfig.platformName || 'AyurNexus Clinical Board');
  const [tagline, setTagline] = useState(systemConfig.tagline || 'Verified Clinical Repository & Peer-Reviewed Ayurvedic Case Knowledge');
  const [contactEmail, setContactEmail] = useState(systemConfig.footerContactEmail || 'council@ayurnexus.org');
  const [supportPhone, setSupportPhone] = useState(systemConfig.footerContactPhone || '+91 11 4567 8900');
  const [disclaimer, setDisclaimer] = useState(systemConfig.termsConditions || 'AyurNexus is an authenticated medical practitioner portal restricted to licensed Ayurvedic doctors (BAMS/MD/MS). Content is for clinical peer discussion.');
  const [betaMode, setBetaMode] = useState<'OPEN' | 'CLOSED' | 'INVITE_ONLY'>(systemConfig.betaRegistrationMode || 'INVITE_ONLY');
  const [requireBetaCode, setRequireBetaCode] = useState<boolean>(true);
  const [isUpdatingToggle, setIsUpdatingToggle] = useState<boolean>(false);

  // Sync require_beta_code from Firestore AdminConfig/settings document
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
        console.warn('PlatformSettingsModule settings listener notice:', err);
      });
      return () => unsub();
    } catch (e) {
      console.warn('PlatformSettingsModule Firestore init error:', e);
    }
  }, []);

  const handleToggleRequireBetaCode = async (newValue: boolean) => {
    setIsUpdatingToggle(true);
    setRequireBetaCode(newValue);
    try {
      const settingsRef = doc(db, 'AdminConfig', 'settings');
      await setDoc(settingsRef, { require_beta_code: newValue, updatedAt: new Date().toISOString() }, { merge: true });
      addAuditLog('BETA_CODE_REQUIREMENT_TOGGLED', 'ADMIN', 'INFO', `Require Private Beta Code set to ${newValue} by Owner.`);
    } catch (err) {
      console.warn('Error updating require_beta_code in Firestore:', err);
    } finally {
      setIsUpdatingToggle(false);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSystemConfig({
      platformName,
      tagline,
      footerContactEmail: contactEmail,
      footerContactPhone: supportPhone,
      termsConditions: disclaimer,
      betaRegistrationMode: betaMode
    });

    addAuditLog('PLATFORM_SETTINGS_SAVED', 'SYSTEM', 'INFO', `Global platform branding & Beta Mode (${betaMode}) updated by Owner.`);
    alert('Platform settings & Private Beta configuration saved successfully!');
  };

  const handleGenerateCode = () => {
    const newCode = generateInviteCode();
    alert(`New Private Beta Invite Code generated: ${newCode}`);
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-emerald-700" />
            Global Platform Settings & Institutional Branding
          </h2>
          <p className="text-xs text-slate-500">
            Configure platform title, clinical council email, footer disclaimers, and institutional tenant preferences.
          </p>
        </div>
      </div>

      <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Platform Brand Name</label>
            <input
              type="text"
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              required
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Platform Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              required
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Council Contact Email</label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              required
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Council Helpline Phone</label>
            <input
              type="text"
              value={supportPhone}
              onChange={(e) => setSupportPhone(e.target.value)}
              required
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-emerald-700"
            />
          </div>
        </div>

        {/* Private Beta Control Box */}
        <div className="p-5 bg-amber-50 rounded-2xl border border-amber-200 space-y-4">
          
          {/* Live Firestore Toggle Switch: Require Private Beta Code */}
          <div className="p-4 bg-white rounded-xl border border-amber-300 shadow-xs flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs text-slate-900">Require Private Beta Code</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  requireBetaCode 
                    ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                }`}>
                  {requireBetaCode ? 'ACTIVE (RESTRICTED)' : 'BYPASSED (OPEN)'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600">
                {requireBetaCode 
                  ? 'Doctors MUST enter a valid Private Beta invite code (or master code) to register.' 
                  : 'Invite code input is hidden. Anyone with medical credentials can register immediately.'}
              </p>
            </div>

            <button
              type="button"
              disabled={isUpdatingToggle}
              onClick={() => handleToggleRequireBetaCode(!requireBetaCode)}
              className={`p-2 rounded-xl border transition flex items-center gap-2 text-xs font-bold shrink-0 cursor-pointer ${
                requireBetaCode
                  ? 'bg-amber-600 hover:bg-amber-700 text-white border-amber-700'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-700 border-slate-300'
              }`}
            >
              {requireBetaCode ? (
                <>
                  <ToggleRight className="w-5 h-5 text-white" />
                  <span>ENABLED</span>
                </>
              ) : (
                <>
                  <ToggleLeft className="w-5 h-5 text-slate-500" />
                  <span>DISABLED</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-sm font-bold text-amber-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" /> Onboarding Preset Modes
              </h3>
              <p className="text-xs text-amber-800">Configure secondary policy defaults for AyurNexus</p>
            </div>
            <button
              type="button"
              onClick={handleGenerateCode}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1"
            >
              + Generate Beta Invite Code
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setBetaMode('OPEN')}
              className={`p-3 rounded-xl text-xs font-bold border transition text-left ${
                betaMode === 'OPEN'
                  ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div>🔓 Open Registration</div>
              <div className="text-[10px] opacity-80 font-normal mt-0.5">Any Ayurvedic doctor can register</div>
            </button>

            <button
              type="button"
              onClick={() => setBetaMode('INVITE_ONLY')}
              className={`p-3 rounded-xl text-xs font-bold border transition text-left ${
                betaMode === 'INVITE_ONLY'
                  ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div>🎟️ Invite-Only (Beta)</div>
              <div className="text-[10px] opacity-80 font-normal mt-0.5">Requires valid Owner invite code</div>
            </button>

            <button
              type="button"
              onClick={() => setBetaMode('CLOSED')}
              className={`p-3 rounded-xl text-xs font-bold border transition text-left ${
                betaMode === 'CLOSED'
                  ? 'bg-red-700 text-white border-red-800 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div>🔒 Closed Registration</div>
              <div className="text-[10px] opacity-80 font-normal mt-0.5">New practitioner signups disabled</div>
            </button>
          </div>

          {/* Active Invite Codes List */}
          {systemConfig.inviteCodes && systemConfig.inviteCodes.length > 0 && (
            <div className="pt-2">
              <div className="text-[11px] font-bold text-amber-900 uppercase tracking-wider mb-2">Active Invite Codes</div>
              <div className="flex flex-wrap gap-2">
                {systemConfig.inviteCodes.map((inv) => (
                  <div
                    key={inv.code}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 ${
                      inv.isUsed
                        ? 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                        : 'bg-white text-amber-900 border-amber-300 shadow-xs'
                    }`}
                  >
                    <span>{inv.code}</span>
                    <span className="text-[10px] font-sans font-normal text-slate-500">
                      {inv.code.toUpperCase() === 'AYURBETA@2026' || inv.is_reusable || inv.unlimited
                        ? 'Global Master Code (Unlimited Reusable)'
                        : inv.isUsed 
                          ? `(Used by ${inv.usedByEmail || 'doctor'})` 
                          : 'Available'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Legal & Medical Disclaimer Notice</label>
          <textarea
            value={disclaimer}
            onChange={(e) => setDisclaimer(e.target.value)}
            rows={4}
            className="w-full p-3 rounded-xl border border-slate-200 text-xs outline-none focus:border-emerald-700 leading-relaxed"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          Save Platform Settings Live
        </button>

      </form>

    </div>
  );
};
