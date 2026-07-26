import React from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  ShieldCheck, 
  Lock, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Shield, 
  Award
} from 'lucide-react';

export const RolesPermissionsModule: React.FC = () => {
  const roles = [
    { id: 'role-1', name: 'Super Admin Owner', badge: 'OWNER', desc: 'Full root control over all 20 SaaS platform modules', usersCount: 1, permissions: ['*'] },
    { id: 'role-2', name: 'Medical Council Auditor', badge: 'AUDITOR', desc: 'Reviews doctor credentials, degrees, and registration certificates', usersCount: 3, permissions: ['doctors:verify', 'doctors:reject', 'cases:read'] },
    { id: 'role-3', name: 'Community Moderator', badge: 'MODERATOR', desc: 'Moderates practitioner discussions, resolves reported comments', usersCount: 4, permissions: ['discussions:delete', 'discussions:pin', 'reports:resolve'] },
    { id: 'role-4', name: 'Verified Practitioner', badge: 'DOCTOR', desc: 'Verified BAMS/MD/MS doctor with full case publishing rights', usersCount: 142, permissions: ['cases:create', 'cases:comment', 'qna:post'] }
  ];

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-800" />
            Role Hierarchy & Granular Access Control Matrix
          </h2>
          <p className="text-xs text-slate-500">
            Define role boundaries, medical council auditor permissions, and practitioner access privileges.
          </p>
        </div>
      </div>

      {/* Role Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roles.map((role) => (
          <div key={role.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-800" />
                <h3 className="font-serif font-bold text-slate-900 text-sm">{role.name}</h3>
              </div>
              <span className="px-2 py-0.5 bg-amber-100 text-amber-900 font-mono text-[10px] font-bold rounded">
                {role.badge}
              </span>
            </div>

            <p className="text-xs text-slate-600">{role.desc}</p>

            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
              {role.permissions.map((p, i) => (
                <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-700 font-mono text-[10px] rounded font-bold">
                  {p}
                </span>
              ))}
            </div>

            <div className="flex justify-between text-[10px] text-slate-400 pt-1">
              <span>Assigned Users: {role.usersCount}</span>
              <span className="text-emerald-800 font-bold">RBAC Enforced</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
