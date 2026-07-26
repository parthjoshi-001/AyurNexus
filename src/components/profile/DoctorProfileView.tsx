import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ShieldCheck, 
  UserPlus, 
  UserCheck, 
  MapPin, 
  Building, 
  Award, 
  BookOpen, 
  FileText, 
  Eye, 
  Bookmark, 
  Users, 
  ArrowLeft 
} from 'lucide-react';

export const DoctorProfileView: React.FC = () => {
  const { doctors, selectedDoctorId, cases, openCaseDetail, followingDoctors, toggleFollow, setActiveTab } = useApp();

  const [activeTab, setActiveTabLocal] = useState<'cases' | 'research'>('cases');

  const doctor = doctors.find(d => d.id === selectedDoctorId) || doctors[0];

  if (!doctor) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] py-16 px-4 text-center">
        <p className="text-sm font-bold text-[#1C1917]">Doctor profile not found.</p>
        <button onClick={() => setActiveTab('search')} className="mt-4 px-4 py-2 bg-[#064E3B] text-white text-xs rounded-xl">Back to Search</button>
      </div>
    );
  }

  const isFollowing = followingDoctors.includes(doctor.id);
  const doctorCases = cases.filter(c => c.doctorId === doctor.id);

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        
        <button
          onClick={() => setActiveTab('search')}
          className="text-xs font-bold text-[#064E3B] hover:underline flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Case Repository
        </button>

        {/* Doctor Banner Card */}
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-5">
              <img
                src={doctor.avatarUrl}
                alt={doctor.fullName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-[#D4AF37] shadow-sm"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-2xl font-bold text-[#1C1917]">{doctor.fullName}</h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Verified Practitioner
                  </span>
                </div>
                <p className="text-xs font-bold text-[#064E3B]">{doctor.qualification} — {doctor.specialization || 'Ayurvedic Medicine'}</p>
                <p className="text-xs text-[#78716C]">{doctor.hospitalClinic}</p>
                <p className="text-[11px] text-[#A8A29E]">{doctor.medicalCouncil} • License: {doctor.registrationNumber}</p>
              </div>
            </div>

            <button
              onClick={() => toggleFollow(doctor.id)}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
                isFollowing
                  ? 'bg-[#FAF8F5] text-[#1C1917] border border-[#E8E2D8] hover:bg-[#F4F0EA]'
                  : 'bg-[#064E3B] text-white hover:bg-[#047857]'
              }`}
            >
              {isFollowing ? <UserCheck className="w-4 h-4 text-[#047857]" /> : <UserPlus className="w-4 h-4 text-[#D4AF37]" />}
              <span>{isFollowing ? 'Following Practitioner' : 'Follow Practitioner'}</span>
            </button>
          </div>

          <p className="text-xs text-[#57534E] leading-relaxed pt-4 border-t border-[#F4F0EA]">
            {doctor.bio}
          </p>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-4 border-t border-[#F4F0EA]">
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8] text-center">
              <div className="text-lg font-serif font-bold text-[#064E3B]">{doctorCases.length}</div>
              <div className="text-[10px] text-[#78716C]">Cases Published</div>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8] text-center">
              <div className="text-lg font-serif font-bold text-[#D4AF37]">{doctor.followersCount}</div>
              <div className="text-[10px] text-[#78716C]">Followers</div>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8] text-center">
              <div className="text-lg font-serif font-bold text-[#1C1917]">{doctor.viewsCount}</div>
              <div className="text-[10px] text-[#78716C]">Total Case Views</div>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8] text-center">
              <div className="text-lg font-serif font-bold text-[#064E3B]">{doctor.experienceYears || 0} Yrs</div>
              <div className="text-[10px] text-[#78716C]">Clinical Experience</div>
            </div>
          </div>
        </div>

        {/* Tab Switching */}
        <div className="flex items-center gap-2 border-b border-[#E8E2D8] pb-1">
          <button
            onClick={() => setActiveTabLocal('cases')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'cases' ? 'bg-[#064E3B] text-white' : 'bg-[#FAF8F5] text-[#57534E]'
            }`}
          >
            Published Clinical Cases ({doctorCases.length})
          </button>
          <button
            onClick={() => setActiveTabLocal('research')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'research' ? 'bg-[#064E3B] text-white' : 'bg-[#FAF8F5] text-[#57534E]'
            }`}
          >
            Research Papers & Publications ({doctor.researchPapers?.length || 0})
          </button>
        </div>

        {/* Content */}
        {activeTab === 'cases' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {doctorCases.map(c => (
              <div 
                key={c.id} 
                onClick={() => openCaseDetail(c.id)}
                className="p-5 rounded-2xl bg-white border border-[#E8E2D8] hover:shadow-md transition cursor-pointer space-y-2"
              >
                <span className="text-[10px] font-bold text-[#064E3B] uppercase tracking-wider">{c.disease.category}</span>
                <h3 className="font-serif text-sm font-bold text-[#1C1917] line-clamp-2">{c.title}</h3>
                <p className="text-xs text-[#78716C]">Outcome: <strong className="text-emerald-700">{c.outcome.outcomeCategory}</strong></p>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 space-y-3 text-xs">
            {doctor.researchPapers && doctor.researchPapers.length > 0 ? (
              doctor.researchPapers.map(rp => (
                <div key={rp.id} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2D8] space-y-1">
                  <h4 className="font-bold text-[#1C1917]">{rp.title}</h4>
                  <p className="text-[#78716C]">{rp.journal} ({rp.year})</p>
                </div>
              ))
            ) : (
              <p className="text-[#78716C] py-4 text-center">No research papers attached to profile yet.</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
