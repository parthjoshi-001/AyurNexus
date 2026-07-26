import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  HardDrive, 
  Folder, 
  FileText, 
  Upload, 
  Trash2, 
  ShieldCheck, 
  ExternalLink, 
  Download, 
  Search,
  Check,
  ShieldAlert
} from 'lucide-react';

export const StorageManagerModule: React.FC = () => {
  const { addAuditLog } = useApp();

  const [buckets] = useState([
    { id: 'b1', name: 'ayurnexus-clinical-degrees', count: 142, size: '284 MB', access: 'RESTRICTED_CLINICAL_AUDIT' },
    { id: 'b2', name: 'ayurnexus-mri-scans', count: 89, size: '1.4 GB', access: 'HIPAA_ENCRYPTED' },
    { id: 'b3', name: 'ayurnexus-research-pdfs', count: 210, size: '620 MB', access: 'PUBLIC_VERIFIED_READ' },
    { id: 'b4', name: 'ayurnexus-avatars', count: 180, size: '45 MB', access: 'PUBLIC_READ' }
  ]);

  const [files, setFiles] = useState([
    { id: 'f-1', name: 'BAMS_Degree_Dr_Ananya.pdf', bucket: 'ayurnexus-clinical-degrees', size: '2.4 MB', date: '2026-07-22', scan: 'CLEAN' },
    { id: 'f-2', name: 'MCIM_License_Registration_2026.pdf', bucket: 'ayurnexus-clinical-degrees', size: '1.8 MB', date: '2026-07-22', scan: 'CLEAN' },
    { id: 'f-3', name: 'MRI_Lumbar_Spine_Case89.jpg', bucket: 'ayurnexus-mri-scans', size: '8.1 MB', date: '2026-07-21', scan: 'CLEAN' },
    { id: 'f-4', name: 'Panchakarma_Vamana_Protocol_Guide.pdf', bucket: 'ayurnexus-research-pdfs', size: '4.5 MB', date: '2026-07-18', scan: 'CLEAN' }
  ]);

  const handlePurgeFile = (id: string, name: string) => {
    if (confirm(`Permanently purge file "${name}" from cloud storage?`)) {
      setFiles(prev => prev.filter(f => f.id !== id));
      addAuditLog('STORAGE_FILE_PURGED', 'ADMIN', 'WARN', `File "${name}" purged from cloud storage.`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-emerald-700" />
            Cloud Object Storage & File Attachment Manager
          </h2>
          <p className="text-xs text-slate-500">
            Monitor encrypted storage buckets, degree attachments, high-res medical scans, and malware threat scanning filters.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200">
            Total Storage Used: 2.35 GB / 100 GB
          </span>
        </div>
      </div>

      {/* Bucket Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {buckets.map((b) => (
          <div key={b.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <Folder className="w-6 h-6 text-emerald-800" />
              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                {b.size}
              </span>
            </div>
            <div className="font-mono text-xs font-bold text-slate-900 truncate">{b.name}</div>
            <div className="flex justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-100">
              <span>{b.count} Objects</span>
              <span className="text-emerald-800 font-semibold">{b.access}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Files List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800 flex items-center justify-between">
          <span>Active Storage Files</span>
          <span className="text-[10px] text-emerald-800 font-mono font-bold">Malware Shield Active</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">File Name</th>
                <th className="p-4">Bucket</th>
                <th className="p-4">Size</th>
                <th className="p-4">Virus Scan</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {files.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-4 font-bold text-slate-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{f.name}</span>
                  </td>
                  <td className="p-4 font-mono text-[11px] text-slate-600">{f.bucket}</td>
                  <td className="p-4 font-mono text-slate-800">{f.size}</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold inline-flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-700" /> CLEAN ✓
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handlePurgeFile(f.id, f.name)}
                      className="p-1.5 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 rounded-lg transition"
                      title="Purge File"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
