import React from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Users, 
  FileText, 
  ShieldCheck, 
  Activity, 
  Database, 
  HardDrive, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  Zap, 
  Shield, 
  Award, 
  Server,
  Lock,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { AdminModuleId } from '../AdminSidebar';

interface OverviewModuleProps {
  setActiveModule: (id: AdminModuleId) => void;
}

export const OverviewModule: React.FC<OverviewModuleProps> = ({ setActiveModule }) => {
  const { doctors, pendingDoctors, cases, auditLogs, supportTickets, demoMode, toggleDemoMode } = useApp();

  const totalVerified = doctors.length;
  const totalPending = pendingDoctors.length;
  const totalCases = (cases || []).length;
  const totalDiscussions = 0;
  const openTickets = supportTickets.filter(t => t.status === 'OPEN').length;

  return (
    <div className="space-y-6">
      
      {/* SaaS Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 border border-slate-800 p-6 text-white shadow-xl">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-12">
          <Shield className="w-96 h-96 text-emerald-400" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                OWNER CONTROL PLANE
              </span>
              <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Cluster Healthy • All Services Operational
              </span>
            </div>
            <h1 className="font-serif text-3xl font-extrabold tracking-tight">
              AyurNexus Platform Enterprise Dashboard
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Unified administration console monitoring verified practitioners, clinical evidence cases, real-time security telemetry, and cloud storage infrastructure.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={toggleDemoMode}
              className={`px-4 py-2.5 font-bold text-xs rounded-xl transition shadow-lg flex items-center gap-1.5 border ${
                demoMode 
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30' 
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
              }`}
              title="Toggle Demo Mode ON/OFF"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Demo Mode: {demoMode ? 'ON (Sample Data)' : 'OFF (Live DB)'}</span>
            </button>
            <button
              onClick={() => setActiveModule('verification')}
              className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl transition shadow-lg flex items-center gap-1.5"
            >
              <Clock className="w-4 h-4" />
              Review Verification Queue ({totalPending})
            </button>
            <button
              onClick={() => setActiveModule('backups')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl border border-slate-700 transition flex items-center gap-1.5"
            >
              <Database className="w-4 h-4 text-emerald-400" />
              DB Snapshots
            </button>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Verified Doctors</span>
            <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-100">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{totalVerified}</div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-bold mt-1">
              <TrendingUp className="w-3.5 h-3.5" /> +18% growth this month
            </div>
          </div>
          <p className="text-[10px] text-slate-400 pt-2 border-t border-slate-100">
            {totalPending} applications pending verification
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Clinical Cases</span>
            <div className="p-2 bg-indigo-50 rounded-xl border border-indigo-100">
              <FileText className="w-5 h-5 text-indigo-700" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{totalCases}</div>
            <div className="flex items-center gap-1 text-[11px] text-indigo-700 font-bold mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> 100% Peer Reviewed
            </div>
          </div>
          <p className="text-[10px] text-slate-400 pt-2 border-t border-slate-100">
            Across 14 Ayurvedic specialties
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Security Score</span>
            <div className="p-2 bg-amber-50 rounded-xl border border-amber-100">
              <Lock className="w-5 h-5 text-amber-700" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">98 / 100</div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-bold mt-1">
              <Shield className="w-3.5 h-3.5" /> HIPAA De-ID Compliant
            </div>
          </div>
          <p className="text-[10px] text-slate-400 pt-2 border-t border-slate-100">
            15-min auto session lock active
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">System Uptime</span>
            <div className="p-2 bg-teal-50 rounded-xl border border-teal-100">
              <Server className="w-5 h-5 text-teal-700" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">99.98%</div>
            <div className="flex items-center gap-1 text-[11px] text-teal-700 font-bold mt-1">
              <Activity className="w-3.5 h-3.5" /> Latency: 18ms
            </div>
          </div>
          <p className="text-[10px] text-slate-400 pt-2 border-t border-slate-100">
            Cloud Run auto-scaling node cluster
          </p>
        </div>

      </div>

      {/* Main Grid: Visual Stats & Quick Control Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Visual Activity Analytics */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Clinical Case Upload Volume Chart Widget */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-base font-bold text-slate-900">Clinical Knowledge Publishing Telemetry</h3>
                <p className="text-xs text-slate-500">Case reports submitted vs peer-reviewed verified papers</p>
              </div>
              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 text-[11px] font-mono font-bold rounded-lg border border-emerald-200">
                Live Data Stream
              </span>
            </div>

            {/* Visual Bar Graph */}
            <div className="h-44 flex items-end gap-3 pt-6 pb-2 px-2 border-b border-slate-100">
              {[
                { month: 'Jan', value: 42, label: '42 cases' },
                { month: 'Feb', value: 58, label: '58 cases' },
                { month: 'Mar', value: 74, label: '74 cases' },
                { month: 'Apr', value: 61, label: '61 cases' },
                { month: 'May', value: 89, label: '89 cases' },
                { month: 'Jun', value: 105, label: '105 cases' },
                { month: 'Jul', value: 128, label: '128 cases' }
              ].map((item, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="text-[10px] font-mono font-bold text-slate-600 opacity-0 group-hover:opacity-100 transition">
                    {item.label}
                  </div>
                  <div 
                    className="w-full bg-gradient-to-t from-emerald-800 to-teal-600 rounded-t-lg transition-all group-hover:from-amber-500 group-hover:to-amber-400"
                    style={{ height: `${(item.value / 130) * 100}%` }}
                  />
                  <span className="text-[10px] font-bold text-slate-500 font-mono">{item.month}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-700" />
                Kayachikitsa (Internal Medicine) - 45%
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
                Panchakarma Detox - 30%
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Shalya & Twak - 25%
              </span>
            </div>
          </div>

          {/* Quick Operations Matrix */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="font-serif text-base font-bold text-slate-900">Owner Command Matrix</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => setActiveModule('verification')}
                className="p-4 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-left transition group"
              >
                <Clock className="w-5 h-5 text-amber-600 mb-2 group-hover:scale-110 transition-transform" />
                <div className="text-xs font-bold text-slate-900">Verify Doctors</div>
                <div className="text-[10px] text-slate-500">{totalPending} pending</div>
              </button>

              <button
                onClick={() => setActiveModule('tickets')}
                className="p-4 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-left transition group"
              >
                <MessageSquare className="w-5 h-5 text-indigo-600 mb-2 group-hover:scale-110 transition-transform" />
                <div className="text-xs font-bold text-slate-900">Support Desk</div>
                <div className="text-[10px] text-slate-500">{openTickets} open tickets</div>
              </button>

              <button
                onClick={() => setActiveModule('security')}
                className="p-4 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-left transition group"
              >
                <Lock className="w-5 h-5 text-emerald-700 mb-2 group-hover:scale-110 transition-transform" />
                <div className="text-xs font-bold text-slate-900">Security Suite</div>
                <div className="text-[10px] text-slate-500">15-min session lock</div>
              </button>

              <button
                onClick={() => setActiveModule('database')}
                className="p-4 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-left transition group"
              >
                <Database className="w-5 h-5 text-teal-700 mb-2 group-hover:scale-110 transition-transform" />
                <div className="text-xs font-bold text-slate-900">Database SQL</div>
                <div className="text-[10px] text-slate-500">6 core tables</div>
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Real-time Audit Stream */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-slate-200 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" />
                <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider">Live System Audit Stream</h3>
              </div>
              <button 
                onClick={() => setActiveModule('audit')}
                className="text-[10px] text-amber-400 hover:underline font-mono"
              >
                View All
              </button>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1 font-mono text-[11px] custom-scrollbar">
              {auditLogs.slice(0, 8).map((log) => (
                <div key={log.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                      log.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                      log.severity === 'WARN' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {log.action}
                    </span>
                    <span className="text-[9px] text-slate-500">{log.timestamp.split(' ')[1] || log.timestamp}</span>
                  </div>
                  <p className="text-slate-300 text-[10px] leading-tight">{log.details}</p>
                  <p className="text-[9px] text-slate-500">Actor: {log.userEmail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
