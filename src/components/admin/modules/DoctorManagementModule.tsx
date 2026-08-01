import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { DoctorProfile } from '../../../types';
import { 
  Users, 
  Search, 
  ShieldCheck, 
  ShieldAlert, 
  Ban, 
  CheckCircle2, 
  KeyRound, 
  Edit3, 
  Trash2, 
  Eye, 
  Filter, 
  Award, 
  Building, 
  Mail, 
  Phone,
  UserX,
  UserCheck,
  X
} from 'lucide-react';

export const DoctorManagementModule: React.FC = () => {
  const { doctors, pendingDoctors, openDoctorProfile, addAuditLog, deleteDoctor } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'VERIFIED' | 'PENDING' | 'SUSPENDED'>('ALL');
  
  const [selectedDoctorForAction, setSelectedDoctorForAction] = useState<DoctorProfile | null>(null);
  const [actionModalType, setActionModalType] = useState<'SUSPEND' | 'RESET_PASS' | 'EDIT' | 'DELETE' | null>(null);

  const [editForm, setEditForm] = useState({
    fullName: '',
    specialization: '',
    hospitalClinic: '',
    registrationNumber: ''
  });

  const allDoctors = [...doctors, ...pendingDoctors];

  const filteredDoctors = allDoctors.filter(doc => {
    const matchesSearch = 
      doc.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.medicalCouncil.toLowerCase().includes(searchTerm.toLowerCase());

    const isPending = pendingDoctors.some(p => p.id === doc.id);
    const isVerified = doctors.some(d => d.id === doc.id);

    if (statusFilter === 'VERIFIED') return matchesSearch && isVerified;
    if (statusFilter === 'PENDING') return matchesSearch && isPending;
    return matchesSearch;
  });

  const handleActionConfirm = () => {
    if (!selectedDoctorForAction) return;

    if (actionModalType === 'SUSPEND') {
      addAuditLog(
        'DOCTOR_SUSPENDED_BY_OWNER',
        'ADMIN',
        'WARN',
        `Doctor account ${selectedDoctorForAction.fullName} (${selectedDoctorForAction.email}) was suspended by Owner.`
      );
      alert(`Practitioner ${selectedDoctorForAction.fullName} has been suspended.`);
    } else if (actionModalType === 'RESET_PASS') {
      addAuditLog(
        'DOCTOR_PASSWORD_RESET_FORCE',
        'SECURITY',
        'WARN',
        `Forced password reset initiated for ${selectedDoctorForAction.email}`
      );
      alert(`Temporary reset credentials sent to ${selectedDoctorForAction.email}`);
    } else if (actionModalType === 'DELETE') {
      if (window.confirm(`Are you sure you want to permanently delete doctor record for ${selectedDoctorForAction.fullName}? This cannot be undone.`)) {
        deleteDoctor(selectedDoctorForAction.id);
        addAuditLog(
          'DOCTOR_ACCOUNT_DELETED',
          'ADMIN',
          'CRITICAL',
          `Doctor record ${selectedDoctorForAction.fullName} deleted permanently from registry.`
        );
        alert(`Doctor account ${selectedDoctorForAction.fullName} removed.`);
      }
    }

    setActionModalType(null);
    setSelectedDoctorForAction(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-700" />
            Practitioner Directory & Account Governance
          </h2>
          <p className="text-xs text-slate-500">
            Search, suspend, edit profile metadata, or force credential reset for registered BAMS/MD medical practitioners.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200">
            Total Accounts: {allDoctors.length}
          </span>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 w-full md:w-96 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search doctor name, email, reg number, council..."
            className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-600">Status:</span>
          {(['ALL', 'VERIFIED', 'PENDING'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
                statusFilter === st
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Doctors Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Practitioner Name</th>
                <th className="p-4">Degree & Council</th>
                <th className="p-4">Reg Number</th>
                <th className="p-4">Status</th>
                <th className="p-4">Contact</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDoctors.map((doc) => {
                const isVerified = doctors.some(d => d.id === doc.id);
                return (
                  <tr key={doc.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={doc.avatarUrl}
                          alt={doc.fullName}
                          className="w-9 h-9 rounded-full object-cover border border-amber-300"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{doc.fullName}</div>
                          <div className="text-[10px] text-emerald-800 font-semibold">{doc.specialization}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-slate-800">{doc.qualification}</div>
                      <div className="text-[10px] text-slate-500">{doc.medicalCouncil}</div>
                    </td>
                    <td className="p-4 font-mono font-bold text-slate-800">
                      {doc.registrationNumber}
                    </td>
                    <td className="p-4">
                      {isVerified ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200">
                          <ShieldAlert className="w-3 h-3 text-amber-600" /> Pending Audit
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="text-slate-700">{doc.email}</div>
                      <div className="text-[10px] text-slate-400">{doc.phone}</div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openDoctorProfile(doc.id)}
                          title="View Public Profile"
                          className="p-1.5 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 rounded-lg transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedDoctorForAction(doc);
                            setActionModalType('RESET_PASS');
                          }}
                          title="Force Password Reset"
                          className="p-1.5 bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 rounded-lg transition"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedDoctorForAction(doc);
                            setActionModalType('SUSPEND');
                          }}
                          title="Suspend Doctor"
                          className="p-1.5 bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 rounded-lg transition"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedDoctorForAction(doc);
                            setActionModalType('DELETE');
                          }}
                          title="Delete Doctor Record"
                          className="p-1.5 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 rounded-lg transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Modal */}
      {actionModalType && selectedDoctorForAction && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <h3 className="font-serif font-bold text-slate-900 text-base">
                {actionModalType === 'SUSPEND' && 'Suspend Doctor Account'}
                {actionModalType === 'RESET_PASS' && 'Force Credential Reset'}
                {actionModalType === 'DELETE' && 'Remove Doctor Record'}
              </h3>
              <button onClick={() => setActionModalType(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Target practitioner: <strong className="text-slate-900">{selectedDoctorForAction.fullName}</strong> ({selectedDoctorForAction.email})
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setActionModalType(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleActionConfirm}
                className="px-4 py-2 bg-emerald-800 text-white text-xs font-bold rounded-xl hover:bg-emerald-900 shadow-md"
              >
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
