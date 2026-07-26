import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, UserPlus, UserCheck, Search, Users, Award, BookOpen } from 'lucide-react';

export const CommunityPage: React.FC = () => {
  const { doctors, openDoctorProfile, followingDoctors, toggleFollow, cases, openCaseDetail } = useApp();

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E2D8] shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-1">
            Peer Research Network
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#1C1917]">Verified Practitioner Community</h1>
          <p className="text-xs text-[#78716C] mt-0.5">
            Connect with verified BAMS, MD, and PhD practitioners documenting evidence-based Ayurvedic treatment cases.
          </p>
        </div>

        {/* Verified Practitioners Directory Grid */}
        <div className="space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#1C1917] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#064E3B]" />
            <span>Top Verified Practitioners ({doctors.length})</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {doctors.map((doc) => {
              const isFollowing = followingDoctors.includes(doc.id);
              const docCasesCount = cases.filter(c => c.doctorId === doc.id).length;

              return (
                <div
                  key={doc.id}
                  className="bg-white rounded-2xl border border-[#E8E2D8] p-6 hover:shadow-lg transition space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={doc.avatarUrl}
                        alt={doc.fullName}
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-[#D4AF37]"
                      />
                      <div>
                        <h3 
                          onClick={() => openDoctorProfile(doc.id)}
                          className="font-serif text-base font-bold text-[#1C1917] hover:text-[#064E3B] cursor-pointer flex items-center gap-1"
                        >
                          {doc.fullName} <ShieldCheck className="w-4 h-4 text-[#047857]" />
                        </h3>
                        <p className="text-xs font-medium text-[#064E3B]">{doc.qualification}</p>
                        <p className="text-[10px] text-[#78716C]">{doc.specialization}</p>
                      </div>
                    </div>

                    <p className="text-xs text-[#57534E] line-clamp-2 leading-relaxed bg-[#FAF8F5] p-3 rounded-xl border border-[#E8E2D8]">
                      {doc.bio}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F4F0EA] flex items-center justify-between text-xs">
                    <span className="text-[#78716C]">
                      <strong className="text-[#1C1917]">{docCasesCount}</strong> Cases
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openDoctorProfile(doc.id)}
                        className="px-3 py-1.5 rounded-lg border border-[#E8E2D8] text-xs font-semibold hover:bg-[#F4F0EA]"
                      >
                        Profile
                      </button>

                      <button
                        onClick={() => toggleFollow(doc.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                          isFollowing
                            ? 'bg-[#FAF8F5] text-[#1C1917] border border-[#E8E2D8]'
                            : 'bg-[#064E3B] text-white hover:bg-[#047857]'
                        }`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
