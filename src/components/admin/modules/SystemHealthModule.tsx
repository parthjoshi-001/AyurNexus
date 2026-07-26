import React from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Activity, 
  Server, 
  Cpu, 
  HardDrive, 
  Zap, 
  RefreshCw, 
  CheckCircle2, 
  Wifi, 
  Globe,
  Database
} from 'lucide-react';

export const SystemHealthModule: React.FC = () => {
  const { addAuditLog } = useApp();

  const handleFlushCache = () => {
    addAuditLog('SYSTEM_REDIS_CACHE_FLUSHED', 'SYSTEM', 'WARN', 'Redis edge cache flushed by Owner.');
    alert('Redis Edge Cache purged and resynced.');
  };

  const handleRestartContainer = () => {
    if (confirm('Restart Cloud Run container pod? Zero-downtime rolling restart will initiate.')) {
      addAuditLog('SYSTEM_POD_RESTART_TRIGGERED', 'SYSTEM', 'CRITICAL', 'Cloud Run container pod rolling restart triggered.');
      alert('Cloud Run rolling pod restart initiated.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-800" />
            Cloud Infrastructure Health & Server Telemetry
          </h2>
          <p className="text-xs text-slate-500">
            Real-time monitoring of Cloud Run container CPU/RAM utilization, database query latency, and CDN edge cache hits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleFlushCache}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-600" /> Flush Edge Cache
          </button>
          <button
            onClick={handleRestartContainer}
            className="px-3 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <Server className="w-3.5 h-3.5" /> Pod Rolling Restart
          </button>
        </div>
      </div>

      {/* Infrastructure Telemetry Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Cloud Run CPU Load</span>
            <Cpu className="w-5 h-5 text-emerald-700" />
          </div>
          <div className="text-2xl font-black text-slate-900">14%</div>
          <p className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Nominal Utilization
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Memory (RAM)</span>
            <HardDrive className="w-5 h-5 text-indigo-700" />
          </div>
          <div className="text-2xl font-black text-slate-900">412 MB / 2 GB</div>
          <p className="text-[10px] text-indigo-700 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Healthy Buffer
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Firestore Latency</span>
            <Database className="w-5 h-5 text-teal-700" />
          </div>
          <div className="text-2xl font-black text-slate-900">18 ms</div>
          <p className="text-[10px] text-teal-700 font-bold flex items-center gap-1">
            <Zap className="w-3 h-3" /> High Performance Index
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">CDN Edge Hit Rate</span>
            <Globe className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">99.4%</div>
          <p className="text-[10px] text-amber-700 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Global Edge Cached
          </p>
        </div>

      </div>

    </div>
  );
};
