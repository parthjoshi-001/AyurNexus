import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  FileCheck2, 
  UserCheck, 
  MessageSquare, 
  ShieldAlert, 
  Bell, 
  BarChart3, 
  Database, 
  HardDrive, 
  SlidersHorizontal, 
  Lock, 
  History, 
  Save, 
  LifeBuoy, 
  Mail, 
  KeyRound, 
  ShieldCheck, 
  ToggleLeft, 
  Activity,
  ChevronRight,
  Shield,
  Sparkles
} from 'lucide-react';

export type AdminModuleId = 
  | 'overview'
  | 'doctors'
  | 'cases'
  | 'verification'
  | 'community'
  | 'reports'
  | 'notifications'
  | 'analytics'
  | 'database'
  | 'storage'
  | 'settings'
  | 'security'
  | 'audit'
  | 'backups'
  | 'tickets'
  | 'email_otp'
  | 'api'
  | 'roles'
  | 'feature_flags'
  | 'health';

interface AdminSidebarProps {
  activeModule: AdminModuleId;
  setActiveModule: (id: AdminModuleId) => void;
  pendingDoctorCount: number;
  openTicketsCount: number;
}

interface NavGroup {
  groupName: string;
  items: Array<{
    id: AdminModuleId;
    label: string;
    icon: React.ElementType;
    badge?: string | number;
    badgeColor?: string;
  }>;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeModule,
  setActiveModule,
  pendingDoctorCount,
  openTicketsCount
}) => {
  const navGroups: NavGroup[] = [
    {
      groupName: 'CORE OPERATIONS',
      items: [
        { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
        { id: 'doctors', label: 'Doctor Management', icon: Users },
        { id: 'cases', label: 'Clinical Case Management', icon: FileCheck2 },
        { 
          id: 'verification', 
          label: 'Doctor Verification', 
          icon: UserCheck, 
          badge: pendingDoctorCount > 0 ? pendingDoctorCount : undefined,
          badgeColor: 'bg-amber-500 text-slate-950 font-black' 
        },
        { id: 'community', label: 'Community Management', icon: MessageSquare }
      ]
    },
    {
      groupName: 'MODERATION & COMMS',
      items: [
        { id: 'reports', label: 'Reports & Moderation', icon: ShieldAlert },
        { id: 'notifications', label: 'Notifications & Broadcasts', icon: Bell },
        { 
          id: 'tickets', 
          label: 'Support Tickets', 
          icon: LifeBuoy, 
          badge: openTicketsCount > 0 ? openTicketsCount : undefined,
          badgeColor: 'bg-emerald-500 text-slate-950 font-black' 
        }
      ]
    },
    {
      groupName: 'DATA & INFRASTRUCTURE',
      items: [
        { id: 'analytics', label: 'Analytics & Insights', icon: BarChart3 },
        { id: 'database', label: 'Database Explorer', icon: Database },
        { id: 'storage', label: 'Storage Manager', icon: HardDrive },
        { id: 'backups', label: 'Backup & Restore', icon: Save }
      ]
    },
    {
      groupName: 'SECURITY & GOVERNANCE',
      items: [
        { id: 'security', label: 'Security Center', icon: Lock },
        { id: 'audit', label: 'Audit Logs', icon: History },
        { id: 'roles', label: 'Role & Permissions', icon: ShieldCheck },
        { id: 'feature_flags', label: 'Feature Flags', icon: ToggleLeft }
      ]
    },
    {
      groupName: 'SYSTEM & APIS',
      items: [
        { id: 'settings', label: 'Platform Settings', icon: SlidersHorizontal },
        { id: 'email_otp', label: 'Email & OTP Settings', icon: Mail },
        { id: 'api', label: 'API Configuration', icon: KeyRound },
        { id: 'health', label: 'System Health', icon: Activity, badge: '99.98%', badgeColor: 'bg-emerald-600/30 text-emerald-400 border border-emerald-500/30' }
      ]
    }
  ];

  return (
    <aside className="w-64 bg-slate-950 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 shadow-2xl min-h-screen select-none">
      
      {/* SaaS Brand Header */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-900/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-emerald-700 p-0.5 shadow-lg flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Shield className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-serif font-extrabold text-white text-base tracking-tight">AyurNexus</span>
              <span className="px-1.5 py-0.2 bg-amber-400/20 text-amber-300 text-[9px] font-black uppercase rounded tracking-wider border border-amber-400/30">
                FOUNDER
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Owner Console v2.4
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Group Items */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-5 custom-scrollbar">
        {navGroups.map((group, idx) => (
          <div key={idx} className="space-y-1">
            <h4 className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
              {group.groupName}
            </h4>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveModule(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                      isActive
                        ? 'bg-gradient-to-r from-emerald-900/80 to-slate-900 text-white font-bold border border-emerald-500/40 shadow-lg shadow-emerald-950/50'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-amber-300'
                      }`} />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge !== undefined && (
                      <span className={`px-2 py-0.5 text-[10px] rounded-full shrink-0 ${item.badgeColor || 'bg-slate-800 text-slate-300'}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom SaaS Tenant Info */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/40 text-[11px] text-slate-400 space-y-2">
        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-mono text-[10px] text-slate-300">Global Cluster: ind-1</span>
          </div>
          <span className="text-[10px] font-bold text-amber-400">Enterprise</span>
        </div>
      </div>

    </aside>
  );
};
