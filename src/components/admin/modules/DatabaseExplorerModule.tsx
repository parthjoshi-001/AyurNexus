import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Database, 
  Table, 
  Search, 
  Terminal, 
  RefreshCw, 
  ChevronRight, 
  FileCode, 
  Layers, 
  HardDrive,
  Eye,
  Check
} from 'lucide-react';

export const DatabaseExplorerModule: React.FC = () => {
  const { doctors, pendingDoctors, cases, auditLogs, supportTickets, systemConfig, securityConfig } = useApp();

  const [activeTable, setActiveTable] = useState<'doctors' | 'cases' | 'discussions' | 'audit_logs' | 'support_tickets' | 'system_config'>('doctors');
  const [queryInput, setQueryInput] = useState('SELECT * FROM doctors WHERE status = "VERIFIED";');
  const [selectedRowData, setSelectedRowData] = useState<any | null>(null);

  const tables = [
    { id: 'doctors', name: 'doctors', rows: doctors.length + pendingDoctors.length, desc: 'Medical practitioner accounts & council licenses' },
    { id: 'cases', name: 'clinical_cases', rows: (cases || []).length, desc: 'Peer-reviewed Ayurvedic treatment case reports' },
    { id: 'discussions', name: 'community_discussions', rows: 2, desc: 'Practitioner Q&A forum threads & comments' },
    { id: 'audit_logs', name: 'audit_logs', rows: auditLogs.length, desc: 'Immutable security & system activity trail' },
    { id: 'support_tickets', name: 'support_tickets', rows: supportTickets.length, desc: 'Practitioner helpdesk inquiry tickets' },
    { id: 'system_config', name: 'system_config', rows: 1, desc: 'Global platform settings & branding configuration' }
  ];

  const getActiveTableData = () => {
    if (activeTable === 'doctors') return [...doctors, ...pendingDoctors];
    if (activeTable === 'cases') return cases || [];
    if (activeTable === 'discussions') return [];
    if (activeTable === 'audit_logs') return auditLogs;
    if (activeTable === 'support_tickets') return supportTickets;
    if (activeTable === 'system_config') return [systemConfig, securityConfig];
    return [];
  };

  const tableData = getActiveTableData();

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-teal-700" />
            Database Explorer & Raw Collection Inspector
          </h2>
          <p className="text-xs text-slate-500">
            Direct visual query interface for Firestore collections and PostgreSQL relational schemas.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-2.5 py-1 bg-slate-900 text-emerald-400 font-bold rounded-xl border border-slate-800">
            Engine: Firestore / PostgreSql (Connected)
          </span>
        </div>
      </div>

      {/* Main Explorer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Table Selector Sidebar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2 lg:col-span-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2 font-mono">
            COLLECTIONS / TABLES
          </h3>

          <div className="space-y-1">
            {tables.map((tbl) => (
              <button
                key={tbl.id}
                onClick={() => {
                  setActiveTable(tbl.id as any);
                  setQueryInput(`SELECT * FROM ${tbl.name};`);
                }}
                className={`w-full text-left p-3 rounded-xl transition flex items-center justify-between group ${
                  activeTable === tbl.id
                    ? 'bg-slate-900 text-white shadow-md font-bold'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Table className={`w-4 h-4 ${activeTable === tbl.id ? 'text-amber-400' : 'text-slate-400'}`} />
                  <div>
                    <div className="text-xs font-mono">{tbl.name}</div>
                    <div className="text-[10px] text-slate-400 opacity-80">{tbl.desc}</div>
                  </div>
                </div>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                  activeTable === tbl.id ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-200 text-slate-600'
                }`}>
                  {tbl.rows}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Query Console & Data Table */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Query Terminal Box */}
          <div className="bg-slate-950 text-slate-200 p-4 rounded-2xl border border-slate-800 space-y-3 font-mono text-xs shadow-xl">
            <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800 pb-2">
              <span className="flex items-center gap-1.5 font-bold text-amber-400">
                <Terminal className="w-3.5 h-3.5" /> Interactive SQL / Firestore Query Terminal
              </span>
              <span className="text-[10px] text-emerald-400">0.002s Execution Time</span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                className="w-full bg-slate-900 text-slate-100 p-2.5 rounded-xl border border-slate-800 outline-none focus:border-amber-400 font-mono text-xs"
              />
              <button
                onClick={() => alert('Query executed against Cloud Cluster sandbox.')}
                className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl shrink-0 transition"
              >
                Run Query
              </button>
            </div>
          </div>

          {/* Raw JSON / Row Viewer Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-800">
                Table: <strong className="text-emerald-800">{activeTable}</strong> ({tableData.length} records returned)
              </span>
            </div>

            <div className="p-4 max-h-96 overflow-auto">
              <pre className="text-[11px] font-mono text-slate-800 bg-slate-50 p-4 rounded-xl border border-slate-200 overflow-x-auto leading-relaxed">
                {JSON.stringify(tableData, null, 2)}
              </pre>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
