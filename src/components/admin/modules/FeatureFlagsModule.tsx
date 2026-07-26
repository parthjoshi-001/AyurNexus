import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  ToggleLeft, 
  ToggleRight, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle,
  Sliders
} from 'lucide-react';

export const FeatureFlagsModule: React.FC = () => {
  const { addAuditLog } = useApp();

  const [flags, setFlags] = useState([
    { id: 'ff-1', key: 'ENABLE_PANCHAKARMA_10STEP_WIZARD', name: 'Panchakarma 10-Step Interactive Protocol Wizard', enabled: true, category: 'CLINICAL' },
    { id: 'ff-2', key: 'ENABLE_AI_PRAKRITI_DIAGNOSTICS', name: 'Gemini AI Prakriti Analysis Engine', enabled: true, category: 'AI_LABS' },
    { id: 'ff-3', key: 'REQUIRE_MOBILE_OTP_ONBOARDING', name: 'Mandatory Mobile SMS OTP Verification', enabled: true, category: 'SECURITY' },
    { id: 'ff-4', key: 'ENABLE_COMMUNITY_PRIVATE_QNA', name: 'Practitioner Private Case Consult Forum', enabled: true, category: 'COMMUNITY' },
    { id: 'ff-5', key: 'ENABLE_HERBAL_FORMULA_CALCULATOR', name: 'Dravya Guna Dosage Calibration Calculator', enabled: true, category: 'CLINICAL' }
  ]);

  const handleToggle = (id: string, key: string, currentVal: boolean) => {
    const newVal = !currentVal;
    setFlags(prev => prev.map(f => f.id === id ? { ...f, enabled: newVal } : f));
    addAuditLog('FEATURE_FLAG_TOGGLED', 'SYSTEM', 'WARN', `Feature flag "${key}" set to ${newVal ? 'ENABLED' : 'DISABLED'}`);
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <ToggleRight className="w-5 h-5 text-indigo-700" />
            Live Feature Flags, Experiments & Runtime Toggles
          </h2>
          <p className="text-xs text-slate-500">
            Instantly turn experimental clinical features, AI diagnostics, or security checks on or off without redeployment.
          </p>
        </div>
      </div>

      {/* Flag List */}
      <div className="space-y-3">
        {flags.map((f) => (
          <div key={f.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-mono text-[10px] font-bold rounded">
                  {f.category}
                </span>
                <span className="font-mono text-xs font-bold text-slate-900">{f.key}</span>
              </div>
              <p className="text-xs text-slate-600">{f.name}</p>
            </div>

            <button
              onClick={() => handleToggle(f.id, f.key, f.enabled)}
              className="flex items-center gap-2 shrink-0 text-xs font-bold transition"
            >
              {f.enabled ? (
                <span className="text-emerald-800 flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                  <ToggleRight className="w-6 h-6 text-emerald-600" /> ENABLED
                </span>
              ) : (
                <span className="text-slate-400 flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                  <ToggleLeft className="w-6 h-6" /> DISABLED
                </span>
              )}
            </button>
          </div>
        ))}
      </div>

    </div>
  );
};
