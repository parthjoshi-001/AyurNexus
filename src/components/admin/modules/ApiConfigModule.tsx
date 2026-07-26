import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  KeyRound, 
  Copy, 
  RefreshCw, 
  ShieldCheck, 
  Check, 
  Zap, 
  Globe, 
  Sliders
} from 'lucide-react';

export const ApiConfigModule: React.FC = () => {
  const { addAuditLog } = useApp();

  const [apiKeys, setApiKeys] = useState([
    { id: 'key-prod-1', name: 'AyurNexus Clinical Core API Key', key: 'ayur_live_pk_98a72f091c884b2e', environment: 'PRODUCTION', rateLimit: '1000 req/min', status: 'ACTIVE' },
    { id: 'key-wh-1', name: 'Medical Council Webhook Signature Secret', key: 'ayur_whsec_71f82029310aefc9', environment: 'PRODUCTION', rateLimit: 'Unlimited', status: 'ACTIVE' },
    { id: 'key-dev-1', name: 'Staging Sandbox Development Key', key: 'ayur_test_pk_0019284fa212903b', environment: 'STAGING', rateLimit: '100 req/min', status: 'ACTIVE' }
  ]);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleRegenerateKey = (id: string, name: string) => {
    if (confirm(`Regenerate API key for "${name}"? Old key will be revoked instantly.`)) {
      const newKeyStr = 'ayur_live_pk_' + Math.random().toString(36).substring(2, 18);
      setApiKeys(prev => prev.map(k => k.id === id ? { ...k, key: newKeyStr } : k));
      addAuditLog('API_KEY_REGENERATED', 'SECURITY', 'CRITICAL', `API Key regenerated for ${name}`);
      alert(`New API key generated: ${newKeyStr}`);
    }
  };

  const handleCopy = (id: string, key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-indigo-700" />
            API Gateway, Webhooks & Rate Limiting Controls
          </h2>
          <p className="text-xs text-slate-500">
            Manage REST & GraphQL integration tokens, webhook secret signatures, and request throttling tiers.
          </p>
        </div>
      </div>

      {/* API Keys Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800 flex items-center justify-between">
          <span>Active Integration API Keys & Tokens</span>
          <span className="text-[10px] text-emerald-800 font-mono font-bold">HTTPS TLS 1.3 Strict</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse font-mono">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Key Identifier</th>
                <th className="p-4">Secret Key Token</th>
                <th className="p-4">Environment</th>
                <th className="p-4">Rate Throttling</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {apiKeys.map((k) => (
                <tr key={k.id} className="hover:bg-slate-50/80 transition font-sans">
                  <td className="p-4">
                    <div className="font-bold text-slate-900 font-sans">{k.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{k.id}</div>
                  </td>
                  <td className="p-4 font-mono font-bold text-slate-800">
                    {k.key}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      k.environment === 'PRODUCTION' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {k.environment}
                    </span>
                  </td>
                  <td className="p-4 font-mono font-bold text-indigo-800">{k.rateLimit}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleCopy(k.id, k.key)}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                        title="Copy Key"
                      >
                        {copiedId === k.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleRegenerateKey(k.id, k.name)}
                        className="p-1.5 bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 rounded-lg transition"
                        title="Regenerate Key"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
