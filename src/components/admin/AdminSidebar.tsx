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
  Activity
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
          badgeColor: 'bg-indigo-500 text-white font-bold' 
        }
      ]
    },
    {
      groupName: 'SYSTEM & DATA',
      items: [
        { id: 'analytics', label: 'Platform Analytics', icon: BarChart3 },
        { id: 'database', label: 'Database Explorer', icon: Database },
        { id: 'storage', label: 'Storage Manager', icon: HardDrive },
        { id: 'backups', label: 'Backups & Restore', icon: Save }
      ]
    },
    {
      groupName: 'SECURITY & AUDIT',
      items: [
        { id: 'security', label: 'Security Center', icon: Lock },
        { id: 'audit', label: 'Audit Logs', icon: History },
        { id: 'roles', label: 'Roles & Permissions', icon: ShieldCheck },
        { id: 'feature_flags', label: 'Feature Flags', icon: ToggleLeft }
      ]
    },
    {
      groupName: 'CONFIGURATION',
      items: [
        { id: 'settings', label: 'Platform Settings', icon: SlidersHorizontal },
        { id: 'email_otp', label: 'Email & OTP Config', icon: Mail },
        { id: 'api', label: 'API & Webhooks', icon: KeyRound },
        { id: 'health', label: 'System Health', icon: Activity }
      ]
    }
  ];

  return (
    <aside className="w-64 bg-[#1C1917] text-slate-300 flex flex-col h-screen sticky top-0 shrink-0 border-r border-[#292524] select-none">
      <div className="p-4 border-b border-[#292524] flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#064E3B] text-white flex items-center justify-center font-bold text-sm">
          A
        </div>
        <div>
          <div className="font-bold text-white text-sm leading-tight">AyurNexus</div>
          <div className="text-[10px] text-amber-400 font-medium">Owner Console</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-4">
        {navGroups.map((group, idx) => (
          <div key={idx} className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              {group.groupName}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition ${
                    isActive 
                      ? 'bg-[#064E3B] text-white shadow-sm' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#292524]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`px-1.5 py-0.5 rounded text-[10px] ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
};
