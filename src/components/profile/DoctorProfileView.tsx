import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ShieldCheck, 
  ArrowLeft,
  Building2,
  Award
} from 'lucide-react';

export const DoctorProfileView: React.FC = () => {
  const { doctors, selectedDoctorId, cases, openCaseDetail, setActiveTab } = useApp();

  const [activeTab, setActiveTabLocal] = useState<'cases' | 'research'>('cases');

  const doctor = doctors.find(d => d.id === selectedDoctorId) || doctors[0];

  if (!doctor) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] py-16 px-4 text-center text-[#333333]">
        <p className="text-sm font-bold">Doctor profile not found.</p>
        <button 
          onClick={() => setActiveTab('search')} 
          className="mt-4 px-4 py-2 bg-[#333333] text-white text-xs font-semibold rounded-xl cursor-pointer"
        >
          Back to Search
        </button>
      </div>
    );
  }

  const doctorCases = cases.filter(c => c.doctorId === doctor.id);
  const hasBio = Boolean(doctor.bio && doctor.bio.trim());
  const hasHospital = Boolean(doctor.hospitalClinic && doctor.hospitalClinic.trim());
  const hasReg = Boolean(doctor.registrationNumber || doctor.medical_registration_number || doctor.medicalCouncil);
  const hasExperience = Boolean(doctor.experienceYears && doctor.experienceYears > 0);
  const hasResearch = Boolean(doctor.researchPapers && doctor.researchPapers.length > 0);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#333333] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Back Button */}
        <button
          onClick={() => setActiveTab('search')}
          className="text-xs font-bold text-[#333333] hover:text-[#000000] flex items-center gap-1.5 cursor-pointer transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Case Repository
        </button>

        {/* Doctor Header Card (Faceless Re-aligned) */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-8 shadow-xs space-y-6">
          
          {/* Vertical Stack: Name, Verified Badge, Qualification, Specialization, Hospital, License */}
          <div className="space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#333333]">
                {doctor.fullName}
              </h1>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                Verified Practitioner
              </span>
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="text-sm font-semibold text-[#333333]">
                {doctor.qualification} {doctor.specialization ? `— ${doctor.specialization}` : ''}
              </p>

              {hasHospital && (
                <p className="text-xs text-[#666666] flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#777777] shrink-0" />
                  <span>{doctor.hospitalClinic}</span>
                </p>
              )}

              {hasReg && (
                <p className="text-[11px] text-[#777777] flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#777777] shrink-0" />
                  <span>
                    {doctor.medicalCouncil ? `${doctor.medicalCouncil} • ` : ''}
                    License: {doctor.registrationNumber || doctor.medical_registration_number}
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Conditional Bio */}
          {hasBio && (
            <div className="pt-4 border-t border-[#EAEAEA]">
              <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                {doctor.bio}
              </p>
            </div>
          )}

          {/* Metrics Row: Only "Cases Published" and "Clinical Experience" (if present) */}
          <div className="pt-4 border-t border-[#EAEAEA]">
            <div className="flex flex-wrap gap-4 items-center justify-start sm:justify-center">
              <div className="flex-1 min-w-[140px] max-w-[220px] p-4 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] text-center space-y-1">
                <div className="text-2xl font-bold text-[#333333]">{doctorCases.length}</div>
                <div className="text-xs font-medium text-[#666666]">Cases Published</div>
              </div>

              {hasExperience && (
                <div className="flex-1 min-w-[140px] max-w-[220px] p-4 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] text-center space-y-1">
                  <div className="text-2xl font-bold text-[#333333]">{doctor.experienceYears} Yrs</div>
                  <div className="text-xs font-medium text-[#666666]">Clinical Experience</div>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Tab Switching */}
        <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-1">
          <button
            onClick={() => setActiveTabLocal('cases')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'cases' 
                ? 'bg-[#333333] text-white shadow-xs' 
                : 'bg-white text-[#666666] border border-[#EAEAEA] hover:bg-[#F8F9FA]'
            }`}
          >
            Published Clinical Cases ({doctorCases.length})
          </button>
          
          {hasResearch && (
            <button
              onClick={() => setActiveTabLocal('research')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'research' 
                  ? 'bg-[#333333] text-white shadow-xs' 
                  : 'bg-white text-[#666666] border border-[#EAEAEA] hover:bg-[#F8F9FA]'
              }`}
            >
              Research Papers ({doctor.researchPapers?.length || 0})
            </button>
          )}
        </div>

        {/* Content Section */}
        {activeTab === 'cases' ? (
          doctorCases.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {doctorCases.map(c => (
                <div 
                  key={c.id} 
                  onClick={() => openCaseDetail(c.id)}
                  className="p-5 rounded-2xl bg-white border border-[#EAEAEA] hover:shadow-md transition cursor-pointer space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-[#333333] uppercase tracking-wider px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#EAEAEA]">
                      {c.disease.category}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {c.outcome.outcomeCategory}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[#333333] line-clamp-2 leading-snug">
                    {c.title}
                  </h3>

                  <div className="text-xs text-[#666666] space-y-1">
                    <p><strong className="text-[#333333]">Ayurvedic Diagnosis:</strong> {c.disease.ayurvedicName}</p>
                    {c.disease.modernName && (
                      <p><strong className="text-[#333333]">Modern Equivalent:</strong> {c.disease.modernName}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-8 text-center text-xs text-[#666666]">
              No published clinical cases found for this practitioner.
            </div>
          )
        ) : (
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 space-y-3 text-xs">
            {doctor.researchPapers && doctor.researchPapers.length > 0 ? (
              doctor.researchPapers.map(rp => (
                <div key={rp.id} className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                  <h4 className="font-bold text-[#333333]">{rp.title}</h4>
                  <p className="text-[#666666]">{rp.journal} ({rp.year})</p>
                </div>
              ))
            ) : (
              <p className="text-[#666666] py-4 text-center">No research papers attached to profile yet.</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

