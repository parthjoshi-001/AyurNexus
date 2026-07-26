import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  FileText, 
  User, 
  ShieldCheck, 
  Clock, 
  MessageSquare,
  Eye
} from 'lucide-react';

export const ReportsModerationModule: React.FC = () => {
  const { addAuditLog } = useApp();

  const [reports, setReports] = useState([
    {
      id: 'rep-101',
      type: 'PATIENT_CONFIDENTIALITY_WARNING',
      targetTitle: 'Case #2026-89: Unverified MRI Image Attached',
      reporter: 'Dr. Vikram Malhotra (MD)',
      reason: 'Patient facial outline visible in original diagnostic scan photo.',
      status: 'OPEN',
      date: '2026-07-23 14:22',
      severity: 'CRITICAL'
    },
    {
      id: 'rep-102',
      type: 'UNSUBSTANTIATED_DOSAGE_CLAIM',
      targetTitle: 'Discussion: Heavy Metal Rasayana High Dose Recommendation',
      reporter: 'Dr. Meera Sen (PhD)',
      reason: 'Contains uncalibrated dosage advisory lacking Bhasma safety verification test.',
      status: 'OPEN',
      date: '2026-07-22 09:15',
      severity: 'WARN'
    },
    {
      id: 'rep-103',
      type: 'PROMOTIONAL_SPAM',
      targetTitle: 'Comment on Panchakarma Protocol',
      reporter: 'Dr. Ananya Vaidya',
      reason: 'Contains external commercial sales link to unapproved supplement brand.',
      status: 'RESOLVED',
      date: '2026-07-20 18:40',
      severity: 'INFO'
    }
  ]);

  const handleResolve = (id: string) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, status: 'RESOLVED' } : r));
    addAuditLog('REPORT_RESOLVED', 'ADMIN', 'INFO', `Compliance report ${id} marked as resolved by Owner.`);
  };

  const handleDismiss = (id: string) => {
    setReports(prev => prev.filter(r => r.id !== id));
    addAuditLog('REPORT_DISMISSED', 'ADMIN', 'INFO', `Compliance report ${id} dismissed.`);
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-700" />
            Compliance & Clinical Content Moderation Queue
          </h2>
          <p className="text-xs text-slate-500">
            Review reported patient privacy violations, dosage inaccuracies, and medical council ethics compliance flags.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-amber-50 text-amber-900 text-xs font-bold rounded-xl border border-amber-200">
            Open Reports: {reports.filter(r => r.status === 'OPEN').length}
          </span>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Report ID & Type</th>
                <th className="p-4">Target Title</th>
                <th className="p-4">Reason & Reporter</th>
                <th className="p-4">Severity</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-4 font-mono font-bold text-slate-900">
                    <div>{r.id}</div>
                    <div className="text-[10px] text-slate-400 font-sans">{r.type}</div>
                  </td>
                  <td className="p-4 font-bold text-slate-800">
                    {r.targetTitle}
                  </td>
                  <td className="p-4">
                    <div className="text-slate-800">{r.reason}</div>
                    <div className="text-[10px] text-slate-400">Reported by {r.reporter} • {r.date}</div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.severity === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                      r.severity === 'WARN' ? 'bg-amber-100 text-amber-800' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {r.severity}
                    </span>
                  </td>
                  <td className="p-4">
                    {r.status === 'OPEN' ? (
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                        OPEN
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        RESOLVED
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    {r.status === 'OPEN' ? (
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleResolve(r.id)}
                          className="px-2.5 py-1 bg-emerald-800 text-white rounded-lg text-[11px] font-semibold hover:bg-emerald-900"
                        >
                          Resolve
                        </button>
                        <button
                          onClick={() => handleDismiss(r.id)}
                          className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-[11px] font-semibold hover:bg-slate-200"
                        >
                          Dismiss
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 font-medium">Completed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
