import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DoctorProfile } from '../../types';
import { 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  ExternalLink, 
  User, 
  Search, 
  Award, 
  Building, 
  Clock, 
  Eye, 
  Check, 
  X 
} from 'lucide-react';

export const DoctorVerificationModule: React.FC = () => {
  const { pendingDoctors, doctors, approveDoctor, rejectDoctor, openDoctorProfile } = useApp();

  const [selectedDoc, setSelectedDoc] = useState<DoctorProfile | null>(
    pendingDoctors.length > 0 ? pendingDoctors[0] : null
  );

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [activeTab, setActiveTab] = useState<'pending' | 'verified'>('pending');

  const handleApprove = (id: string) => {
    approveDoctor(id);
    if (selectedDoc?.id === id) {
      setSelectedDoc(null);
    }
  };

  const handleRejectConfirm = () => {
    if (!selectedDoc) return;
    rejectDoctor(selectedDoc.id, rejectionReason || 'Document details could not be authenticated with the state medical council.');
    setRejectModalOpen(false);
    setSelectedDoc(null);
    setRejectionReason('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-[#1C1917] text-white p-6 rounded-2xl shadow-sm border border-[#332E2B] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded bg-[#6366F1] text-white text-[10px] font-bold uppercase tracking-wider">
              Admin Module
            </span>
            <span className="text-xs text-[#D4AF37] font-semibold">AyurNexus Medical Council Auditor</span>
          </div>
          <h1 className="font-serif text-2xl font-bold">Doctor Credentials Verification Queue</h1>
          <p className="text-xs text-[#A8A29E]">Review degree certificates and state medical council licenses before granting case publishing rights.</p>
        </div>

        <div className="flex items-center gap-3 bg-[#292524] p-3 rounded-xl border border-[#332E2B] text-xs">
          <div className="text-center px-2 border-r border-[#332E2B]">
            <div className="text-lg font-bold text-amber-400">{pendingDoctors.length}</div>
            <div className="text-[10px] text-[#A8A29E]">Pending Verification</div>
          </div>
          <div className="text-center px-2">
            <div className="text-lg font-bold text-emerald-400">{doctors.length}</div>
            <div className="text-[10px] text-[#A8A29E]">Verified Doctors</div>
          </div>
        </div>
      </div>

      {/* Tab Switching */}
      <div className="flex items-center gap-2 border-b border-[#E8E2D8] pb-1">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'pending'
              ? 'bg-[#064E3B] text-white shadow-sm'
              : 'bg-white text-[#57534E] hover:bg-[#F4F0EA] border border-[#E8E2D8]'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Pending Applications ({pendingDoctors.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('verified')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'verified'
              ? 'bg-[#064E3B] text-white shadow-sm'
              : 'bg-white text-[#57534E] hover:bg-[#F4F0EA] border border-[#E8E2D8]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Verified Doctor Directory ({doctors.length})</span>
        </button>
      </div>

      {/* Pending Queue View */}
      {activeTab === 'pending' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* List Column */}
          <div className="space-y-3 lg:col-span-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
              Applications Awaiting Action ({pendingDoctors.length})
            </h3>

            {pendingDoctors.length === 0 ? (
              <div className="p-8 bg-white rounded-2xl border border-[#E8E2D8] text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-sm font-bold text-[#1C1917]">Verification Queue Empty</p>
                <p className="text-xs text-[#78716C]">All doctor applications have been processed.</p>
              </div>
            ) : (
              pendingDoctors.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDoc(doc)}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    selectedDoc?.id === doc.id
                      ? 'bg-[#F4F0EA] border-[#064E3B] shadow-sm ring-1 ring-[#064E3B]'
                      : 'bg-white border-[#E8E2D8] hover:border-[#D4AF37]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={doc.avatarUrl}
                        alt={doc.fullName}
                        className="w-10 h-10 rounded-full object-cover border border-[#D4AF37]"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-[#1C1917]">{doc.fullName}</h4>
                        <p className="text-[11px] text-[#064E3B] font-medium">{doc.qualification}</p>
                        <p className="text-[10px] text-[#78716C]">{doc.medicalCouncil}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 text-[10px] text-[#78716C] flex items-center justify-between pt-2 border-t border-[#F4F0EA]">
                    <span>Reg: <strong className="text-[#1C1917]">{doc.registrationNumber}</strong></span>
                    <span>Submitted: {doc.joinedDate}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Application Detail Column */}
          <div className="lg:col-span-2">
            {selectedDoc ? (
              <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 space-y-6 shadow-sm">
                
                {/* Doctor Info Card */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#E8E2D8]">
                  <div className="flex items-center gap-4">
                    <img
                      src={selectedDoc.avatarUrl}
                      alt={selectedDoc.fullName}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-[#D4AF37]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-serif text-xl font-bold text-[#1C1917]">{selectedDoc.fullName}</h2>
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded">
                          Pending
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#064E3B]">{selectedDoc.qualification} • {selectedDoc.specialization}</p>
                      <p className="text-xs text-[#78716C]">{selectedDoc.hospitalClinic}, {selectedDoc.state}, {selectedDoc.country}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => handleApprove(selectedDoc.id)}
                      className="px-4 py-2.5 rounded-xl bg-[#047857] text-white text-xs font-bold hover:bg-[#065F46] shadow-sm transition flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-4 h-4" /> Approve License
                    </button>
                    <button
                      onClick={() => setRejectModalOpen(true)}
                      className="px-4 py-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold border border-red-200 hover:bg-red-100 transition flex items-center justify-center gap-1.5"
                    >
                      <X className="w-4 h-4" /> Reject
                    </button>
                  </div>
                </div>

                {/* License & Credentials Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8] space-y-1">
                    <span className="text-[10px] font-bold text-[#78716C] uppercase">Registration Number</span>
                    <p className="font-mono text-sm font-bold text-[#1C1917]">{selectedDoc.registrationNumber}</p>
                  </div>

                  <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8] space-y-1">
                    <span className="text-[10px] font-bold text-[#78716C] uppercase">Medical Council</span>
                    <p className="text-xs font-bold text-[#1C1917]">{selectedDoc.medicalCouncil}</p>
                  </div>

                  <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8] space-y-1">
                    <span className="text-[10px] font-bold text-[#78716C] uppercase">Email & Contact</span>
                    <p className="text-xs text-[#1C1917] font-semibold">{selectedDoc.email}</p>
                    <p className="text-[11px] text-[#78716C]">{selectedDoc.phone}</p>
                  </div>

                  <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8] space-y-1">
                    <span className="text-[10px] font-bold text-[#78716C] uppercase">Clinical Experience</span>
                    <p className="text-xs font-bold text-[#1C1917]">{selectedDoc.experienceYears || 0} Years in Practice</p>
                  </div>
                </div>

                {/* Attached Documents */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold text-[#1C1917] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#064E3B]" /> Uploaded Qualification Documents
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <a
                      href={selectedDoc?.degreeCertUrl || undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] hover:bg-[#F4F0EA] transition flex items-center justify-between text-xs font-semibold text-[#1C1917]"
                    >
                      <span>Degree Certificate</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#064E3B]" />
                    </a>

                    <a
                      href={selectedDoc?.registrationCertUrl || undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] hover:bg-[#F4F0EA] transition flex items-center justify-between text-xs font-semibold text-[#1C1917]"
                    >
                      <span>Council Registration</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#064E3B]" />
                    </a>

                    <a
                      href={selectedDoc?.govtIdUrl || undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] hover:bg-[#F4F0EA] transition flex items-center justify-between text-xs font-semibold text-[#1C1917]"
                    >
                      <span>Government ID</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#064E3B]" />
                    </a>
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#E8E2D8] p-12 text-center text-xs text-[#78716C]">
                Select an application from the queue on the left to review documents.
              </div>
            )}
          </div>

        </div>
      )}

      {/* Verified Directory View */}
      {activeTab === 'verified' && (
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 space-y-4 shadow-sm">
          <h3 className="font-serif text-lg font-bold text-[#1C1917]">Verified Practitioner Directory ({doctors.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {doctors.map((doc) => (
              <div key={doc.id} className="p-4 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={doc.avatarUrl} alt={doc.fullName} className="w-12 h-12 rounded-xl object-cover border border-[#D4AF37]" />
                  <div>
                    <h4 className="text-xs font-bold text-[#1C1917] flex items-center gap-1">
                      {doc.fullName} <ShieldCheck className="w-3.5 h-3.5 text-[#047857]" />
                    </h4>
                    <p className="text-[11px] text-[#064E3B]">{doc.qualification} ({doc.specialization})</p>
                    <p className="text-[10px] text-[#78716C]">{doc.medicalCouncil} • {doc.registrationNumber}</p>
                  </div>
                </div>
                <button
                  onClick={() => openDoctorProfile(doc.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#E8E2D8] text-xs font-semibold text-[#1C1917] hover:bg-[#064E3B] hover:text-white transition"
                >
                  View Profile
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectModalOpen && selectedDoc && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif text-lg font-bold text-red-700">Reject Practitioner Verification</h3>
            <p className="text-xs text-[#57534E]">
              State the reason for rejecting <span className="font-bold">{selectedDoc.fullName}</span>'s registration application.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Registration number could not be found on the MCIM public registry..."
              rows={4}
              className="w-full p-3 border border-[#E8E2D8] rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-500"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#57534E] hover:bg-[#F4F0EA]"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectConfirm}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700 shadow-sm"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
