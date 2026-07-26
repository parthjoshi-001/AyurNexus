import React from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  FileText, 
  Globe, 
  Award, 
  Activity,
  Compass
} from 'lucide-react';

export const AnalyticsModule: React.FC = () => {
  const { doctors, cases } = useApp();

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-700" />
            Clinical Platform Analytics & Research Citation Insights
          </h2>
          <p className="text-xs text-slate-500">
            Monitor active practitioner growth, specialty case density, geographic reach across medical councils, and formula citation trends.
          </p>
        </div>
      </div>

      {/* Analytics Visual Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Geographic State Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-slate-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-700" /> Practitioner Density by State Medical Council
            </h3>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              India & International Nodes
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {[
              { state: 'Maharashtra Council of Indian Medicine (MCIM)', count: 342, pct: 38 },
              { state: 'Travancore-Cochin Medical Council (Kerala)', count: 289, pct: 32 },
              { state: 'Karnataka Ayurveda Medical Council', count: 184, pct: 20 },
              { state: 'Delhi Bharatiya Chikitsa Parishad', count: 98, pct: 10 }
            ].map((st, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <span>{st.state}</span>
                  <span className="font-mono text-emerald-800 font-bold">{st.count} Doctors ({st.pct}%)</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-700 to-teal-500 rounded-full"
                    style={{ width: `${st.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prakriti Diagnostic Classification Share */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-slate-900 flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-600" /> Prakriti Classification Index Breakdown
            </h3>
            <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Diagnostic Ratios
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-1">
              <div className="text-xs font-bold text-amber-900">Vata-Pitta Dominant</div>
              <div className="text-2xl font-black text-amber-800">42%</div>
              <p className="text-[10px] text-amber-700">Neurological & Metabolic cases</p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-1">
              <div className="text-xs font-bold text-emerald-900">Pitta-Kapha Dominant</div>
              <div className="text-2xl font-black text-emerald-800">35%</div>
              <p className="text-[10px] text-emerald-700">Inflammatory & Skin disorders</p>
            </div>

            <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200 space-y-1">
              <div className="text-xs font-bold text-teal-900">Kapha-Vata Dominant</div>
              <div className="text-2xl font-black text-teal-800">15%</div>
              <p className="text-[10px] text-teal-700">Respiratory & Joint stiffness</p>
            </div>

            <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-1">
              <div className="text-xs font-bold text-indigo-900">Tridoshaja Sama</div>
              <div className="text-2xl font-black text-indigo-800">8%</div>
              <p className="text-[10px] text-indigo-700">Balanced Preventive cases</p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
