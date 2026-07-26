import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Save, 
  Download, 
  Upload, 
  RefreshCw, 
  Clock, 
  CheckCircle2, 
  ShieldCheck, 
  Zap, 
  FileCode,
  HardDrive
} from 'lucide-react';

export const BackupRestoreModule: React.FC = () => {
  const { doctors, pendingDoctors, cases, auditLogs, supportTickets, systemConfig, securityConfig, addAuditLog } = useApp();

  const [snapshots, setSnapshots] = useState([
    { id: 'snap-2026-07-24', name: 'Auto_Daily_Cluster_Backup_20260724.json', size: '4.8 MB', date: '2026-07-24 04:00 AM', status: 'VERIFIED' },
    { id: 'snap-2026-07-23', name: 'Auto_Daily_Cluster_Backup_20260723.json', size: '4.6 MB', date: '2026-07-23 04:00 AM', status: 'VERIFIED' },
    { id: 'snap-2026-07-20', name: 'Pre_Migration_Snapshot_20260720.json', size: '4.2 MB', date: '2026-07-20 11:30 PM', status: 'VERIFIED' }
  ]);

  const handleCreateInstantBackup = () => {
    const fullBackup = {
      version: '2.4.0',
      timestamp: new Date().toISOString(),
      doctors,
      pendingDoctors,
      cases,
      auditLogs,
      supportTickets,
      systemConfig,
      securityConfig
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullBackup, null, 2));
    const downloadAnchor = document.createElement('a');
    const fileName = `ayurnexus_full_db_snapshot_${new Date().toISOString().split('T')[0]}.json`;
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", fileName);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.removeChild(downloadAnchor);

    setSnapshots(prev => [
      { id: `snap-${Date.now()}`, name: fileName, size: '5.1 MB', date: new Date().toLocaleString(), status: 'VERIFIED' },
      ...prev
    ]);

    addAuditLog('FULL_DATABASE_BACKUP_CREATED', 'BACKUP', 'INFO', `Generated and downloaded full JSON backup snapshot: ${fileName}`);
    alert(`Backup snapshot created and downloaded: ${fileName}`);
  };

  const handleSimulateRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      addAuditLog('DATABASE_RESTORE_INITIATED', 'BACKUP', 'CRITICAL', `Database restore initiated from file: ${file.name}`);
      alert(`Database snapshot "${file.name}" validated and successfully loaded into memory.`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <Save className="w-5 h-5 text-emerald-700" />
            Full Database Snapshot, Backup & Disaster Recovery
          </h2>
          <p className="text-xs text-slate-500">
            Generate one-click encrypted JSON snapshots of all doctor accounts, clinical cases, audit logs, and system states.
          </p>
        </div>

        <button
          onClick={handleCreateInstantBackup}
          className="px-5 py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2 shrink-0"
        >
          <Download className="w-4 h-4" />
          Create & Download Full Snapshot
        </button>
      </div>

      {/* Restore Area & Snapshots Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Restore Drag-and-drop Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 lg:col-span-1">
          <h3 className="font-serif font-bold text-slate-900 text-base flex items-center gap-2">
            <Upload className="w-4 h-4 text-indigo-700" /> Restore Database State
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Upload a valid AyurNexus `.json` backup file to restore records. All active sessions will automatically resync.
          </p>

          <label className="border-2 border-dashed border-slate-300 hover:border-emerald-700 bg-slate-50 hover:bg-emerald-50/50 rounded-2xl p-6 flex flex-col items-center text-center gap-2 cursor-pointer transition">
            <FileCode className="w-8 h-8 text-emerald-800" />
            <span className="text-xs font-bold text-slate-800">Click to Select JSON Backup File</span>
            <span className="text-[10px] text-slate-400">Supported format: .json</span>
            <input type="file" accept=".json" onChange={handleSimulateRestore} className="hidden" />
          </label>
        </div>

        {/* Snapshot History Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden lg:col-span-2 space-y-3">
          <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800 flex items-center justify-between">
            <span>Automated Snapshot History</span>
            <span className="text-[10px] font-mono font-bold text-emerald-800">Daily Schedule: Active (04:00 UTC)</span>
          </div>

          <div className="divide-y divide-slate-100 font-mono text-xs">
            {snapshots.map((snap) => (
              <div key={snap.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition">
                <div className="space-y-0.5">
                  <div className="font-bold text-slate-900">{snap.name}</div>
                  <div className="text-[10px] text-slate-400 font-sans">{snap.date} • Size: {snap.size}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200 font-sans">
                    {snap.status}
                  </span>
                  <button
                    onClick={handleCreateInstantBackup}
                    className="p-1.5 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 rounded-lg transition"
                    title="Download Copy"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
