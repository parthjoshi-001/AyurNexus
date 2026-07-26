import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Bell, 
  Megaphone, 
  AlertTriangle, 
  CheckCircle2, 
  Send, 
  Trash2, 
  Eye, 
  Sparkles,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

export const NotificationsModule: React.FC = () => {
  const { systemConfig, updateSystemConfig, addAuditLog } = useApp();
  const [bannerText, setBannerText] = useState(systemConfig.announcementBannerText || '');
  const [isBannerActive, setIsBannerActive] = useState(systemConfig.showAnnouncementBanner);
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(systemConfig.maintenanceMode);

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    updateSystemConfig({
      showAnnouncementBanner: isBannerActive,
      announcementBannerText: bannerText,
      maintenanceMode: isMaintenanceMode
    });

    addAuditLog('ANNOUNCEMENT_BANNER_UPDATED', 'SYSTEM', 'INFO', `Announcement updated live: "${bannerText}"`);
    alert('Platform notification banner updated live across all active user sessions!');
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-600" />
            Global Platform Announcements & Broadcast Center
          </h2>
          <p className="text-xs text-slate-500">
            Publish top-bar broadcast notices, scheduled maintenance banners, and urgent clinical council bulletins.
          </p>
        </div>
      </div>

      {/* Broadcast Form */}
      <form onSubmit={handleSaveBanner} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-emerald-800" />
            <h3 className="font-serif font-bold text-slate-900 text-base">Top-Bar Announcement Configuration</h3>
          </div>
          <button
            type="button"
            onClick={() => setIsBannerActive(!isBannerActive)}
            className="flex items-center gap-2 text-xs font-bold text-slate-700"
          >
            {isBannerActive ? (
              <span className="text-emerald-700 flex items-center gap-1">
                <ToggleRight className="w-6 h-6 text-emerald-600" /> Banner Active
              </span>
            ) : (
              <span className="text-slate-400 flex items-center gap-1">
                <ToggleLeft className="w-6 h-6" /> Banner Disabled
              </span>
            )}
          </button>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Announcement Text Message</label>
          <textarea
            value={bannerText}
            onChange={(e) => setBannerText(e.target.value)}
            rows={3}
            placeholder="e.g. 🌟 Welcome to AyurNexus Clinical Board! 24 new peer-reviewed Panchakarma case reports published today."
            className="w-full p-3 border border-slate-200 rounded-xl text-xs outline-none focus:border-emerald-700 font-sans"
          />
        </div>

        {/* Maintenance Toggle */}
        <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
            <div>
              <div className="text-xs font-bold text-amber-900">Platform Maintenance Mode</div>
              <p className="text-[11px] text-amber-800">Toggling read-only mode alerts practitioners that publishing is temporarily paused for optimization.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsMaintenanceMode(!isMaintenanceMode)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              isMaintenanceMode ? 'bg-amber-700 text-white shadow' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {isMaintenanceMode ? 'MAINTENANCE ON' : 'NORMAL MODE'}
          </button>
        </div>

        <button
          type="submit"
          className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          Publish Broadcast Live to All Practitioners
        </button>

      </form>

    </div>
  );
};
