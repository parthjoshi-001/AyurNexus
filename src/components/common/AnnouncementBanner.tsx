import React from 'react';
import { useApp } from '../../context/AppContext';
import { AlertTriangle, Megaphone, ShieldAlert, X } from 'lucide-react';

export const AnnouncementBanner: React.FC = () => {
  const { systemConfig, userRole } = useApp();
  const [dismissed, setDismissed] = React.useState(false);

  if (dismissed) return null;

  if (systemConfig?.maintenanceMode) {
    return (
      <div className="bg-amber-600 text-amber-950 px-4 py-2.5 text-xs sm:text-sm font-medium flex items-center justify-between border-b border-amber-500 shadow-inner">
        <div className="flex items-center gap-2 max-w-6xl mx-auto w-full justify-center text-center">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-950 animate-bounce" />
          <span>
            <strong>Scheduled Platform Maintenance Active:</strong> The AyurNexus Clinical Board is conducting database index optimization. Publishing is temporarily read-only.
          </span>
        </div>
      </div>
    );
  }

  if (systemConfig?.showAnnouncementBanner && systemConfig?.announcementBannerText) {
    return (
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-emerald-50 px-4 py-2 text-xs sm:text-sm font-medium flex items-center justify-between border-b border-emerald-700/60 shadow-sm">
        <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-center text-center">
          <Megaphone className="w-4 h-4 text-amber-300 shrink-0 animate-pulse" />
          <span>{systemConfig.announcementBannerText}</span>
        </div>
        <button 
          onClick={() => setDismissed(true)} 
          className="text-emerald-200 hover:text-white p-1 rounded-md hover:bg-emerald-700/50 transition-colors"
          title="Dismiss Announcement"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return null;
};
