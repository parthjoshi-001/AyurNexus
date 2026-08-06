import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Users } from 'lucide-react';

export const CommunityPage: React.FC = () => {
  const { doctors, openDoctorProfile, cases } = useApp();

  // STRICT FILTER: Only show doctors who are explicitly marked as verified AND are not revoked/pending/rejected.
  const verifiedPractitioners = useMemo(() => {
    return doctors.filter(doc => 
      (doc.is_verified === true || doc.status === 'verified') && 
      doc.status !== 'revoked' && 
      doc.status !== 'pending' &&
      doc.status !== 'rejected'
    );
  }, [doctors]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#333333] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#EAEAEA] shadow-xs space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#666666]">
            Peer Research Network
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#333333]">Verified Practitioner Directory</h1>
          <p className="text-xs sm:text-sm text-[#666666] max-w-3xl leading-relaxed">
            Connect with verified BAMS, MD, and PhD practitioners documenting evidence-based Ayurvedic treatment cases.
          </p>
        </div>

        {/* Verified Practitioners Directory Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#333333] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#333333]" />
              <span>Verified Practitioners ({verifiedPractitioners.length})</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {verifiedPractitioners.map((doc) => {
              const docCasesCount = cases.filter(c => c.doctorId === doc.id).length;

              return (
                <div
                  key={doc.id}
                  className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-xs hover:-translate-y-1 hover:shadow-md active:scale-[0.99] transition-all duration-200 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    {/* Header: Name & Blue Verified Badge */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 
                          onClick={() => openDoctorProfile(doc.id)}
                          className="text-base font-bold text-[#333333] hover:text-[#000000] cursor-pointer transition"
                        >
                          {doc.fullName}
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-semibold">
                          <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                          Verified
                        </span>
                      </div>
                      
                      {/* Subtext: Qualification & Specialization */}
                      <p className="text-xs font-medium text-[#666666]">
                        {doc.qualification} {doc.specialization ? `• ${doc.specialization}` : ''}
                      </p>
                      {doc.hospitalClinic && (
                        <p className="text-[11px] text-[#777777]">
                          {doc.hospitalClinic}
                        </p>
                      )}
                    </div>

                    {/* Bio Snippet in light grey inset box */}
                    {doc.bio && doc.bio.trim() && (
                      <p className="text-xs text-[#555555] line-clamp-3 leading-relaxed bg-[#F8F9FA] p-3.5 rounded-xl border border-[#EAEAEA]">
                        {doc.bio}
                      </p>
                    )}
                  </div>

                  {/* Footer: Cases Count + View Profile Button */}
                  <div className="pt-4 border-t border-[#EAEAEA] flex items-center justify-between text-xs">
                    <span className="text-[#666666] font-medium">
                      <strong className="text-[#333333] font-bold">{docCasesCount}</strong> Published Cases
                    </span>

                    <button
                      onClick={() => openDoctorProfile(doc.id)}
                      className="px-4 py-2 rounded-xl bg-[#333333] hover:bg-[#1A1A1A] text-white text-xs font-semibold transition cursor-pointer shadow-xs"
                    >
                      View Profile
                    </button>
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