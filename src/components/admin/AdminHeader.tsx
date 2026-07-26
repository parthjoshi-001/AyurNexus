import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Search, 
  Bell, 
  ShieldCheck, 
  Sparkles, 
  RefreshCw, 
  ExternalLink, 
  LogOut, 
  Globe, 
  Sliders, 
  Terminal,
  Activity,
  Zap,
  Lock
} from 'lucide-react';
import { AdminModuleId } from './AdminSidebar';

interface AdminHeaderProps {
  activeModule: AdminModuleId;
  setActiveModule: (id: AdminModuleId) => void;
  searchTerm: string;
  setSearchTerm: (s: string) => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  activeModule,
  setActiveModule,
  searchTerm,
  setSearchTerm
}) => {
  const { logout, systemConfig, securityConfig } = useApp();
  const [environment, setEnvironment] = useState<'PRODUCTION' | 'STAGING'>('PRODUCTION');

  const moduleTitles: Record<AdminModuleId, { title: string; category: string }> = {
    overview: { title: 'Dashboard Overview', category: 'Core Operations' },
    doctors: { title: 'Doctor Management', category: 'Core Operations' },
    cases: { title: 'Clinical Case Management', category: 'Core Operations' },
    verification: { title: 'Doctor Verification Queue', category: 'Core Operations' },
    community: { title: 'Community & Discussions', category: 'Core Operations' },
    reports: { title: 'Reports & Content Moderation', category: 'Moderation & Comms' },
    notifications: { title: 'Notifications & Announcements', category: 'Moderation & Comms' },
    tickets: { title: 'Support & Helpdesk Tickets', category: 'Moderation & Comms' },
    analytics: { title: 'Analytics & Clinical Insights', category: 'Data & Infrastructure' },
    database: { title: 'Database Explorer & Visualizer', category: 'Data & Infrastructure' },
    storage: { title: 'Storage Manager & Attachments', category: 'Data & Infrastructure' },
    backups: { title: 'Backup & Restore Center', category: 'Data & Infrastructure' },
    security: { title: 'Security Center & Threat Protection', category: 'Security & Governance' },
    audit: { title: 'Audit Trail & Compliance Logs', category: 'Security & Governance' },
    roles: { title: 'Role & Permission Hierarchy', category: 'Security & Governance' },
    feature_flags: { title: 'Feature Flags & Experiments', category: 'Security & Governance' },
    settings: { title: 'Platform Settings & Branding', category: 'System & APIs' },
    email_otp: { title: 'Email & OTP Gateway Config', category: 'System & APIs' },
    api: { title: 'API Gateway & Webhooks', category: 'System & APIs' },
    health: { title: 'System Infrastructure Health', category: 'System & APIs' }
  };

  const currentInfo = moduleTitles[activeModule] || { title: 'Owner Dashboard', category: 'Admin' };

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between shrink-0 text-slate-200">
      
      {/* Breadcrumb & Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-500">{currentInfo.category}</span>
          <span className="text-slate-700">/</span>
          <span className="text-emerald-400 font-bold">{currentInfo.title}</span>
        </div>
      </div>

      {/* Global Command Search */}
      <div className="hidden md:flex items-center gap-2 w-72 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-emerald-500 transition-colors">
        <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search doctors, cases, logs, tickets..."
          className="w-full bg-transparent text-xs text-slate-200 placeholder-slate-500 outline-none"
        />
        <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[9px] font-mono text-slate-500 bg-slate-900 border border-slate-800 rounded">
          ⌘K
        </kbd>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        
        {/* Environment Selector Switcher */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px] font-mono">
          <button
            onClick={() => setEnvironment('PRODUCTION')}
            className={`px-2.5 py-1 rounded-lg font-bold transition ${
              environment === 'PRODUCTION'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            PROD
          </button>
          <button
            onClick={() => setEnvironment('STAGING')}
            className={`px-2.5 py-1 rounded-lg font-bold transition ${
              environment === 'STAGING'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            STAGE
          </button>
        </div>

        {/* Quick Shortcut Buttons */}
        <button
          onClick={() => setActiveModule('backups')}
          title="Create Instant Snapshot"
          className="p-2 bg-slate-950 hover:bg-slate-800 rounded-xl border border-slate-800 text-slate-400 hover:text-white transition"
        >
          <Zap className="w-4 h-4 text-amber-400" />
        </button>

        <button
          onClick={() => setActiveModule('notifications')}
          title="Broadcast Announcement"
          className="p-2 bg-slate-950 hover:bg-slate-800 rounded-xl border border-slate-800 text-slate-400 hover:text-white transition relative"
        >
          <Bell className="w-4 h-4 text-emerald-400" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400 animate-ping" />
        </button>

        {/* Owner Profile Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 p-0.5">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center font-black text-amber-400 text-xs">
              SA
            </div>
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-xs font-bold text-white flex items-center gap-1">
              Super Admin Owner <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <p className="text-[10px] text-slate-400">admin@ayurnexus.org</p>
          </div>

          <button
            onClick={logout}
            title="Sign Out"
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-950/30 rounded-lg transition ml-1"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </div>

    </header>
  );
};
