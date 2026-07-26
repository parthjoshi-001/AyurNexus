import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { ClinicalCase } from '../../../types';
import { 
  FileCheck2, 
  Search, 
  Filter, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  Star, 
  Archive, 
  Trash2, 
  FileText, 
  User, 
  Award, 
  BookOpen,
  Sparkles,
  X
} from 'lucide-react';

export const CaseManagementModule: React.FC = () => {
  const { cases, doctors, openCaseDetail, approveCase, toggleArchiveCase, deleteCase, addAuditLog, ownerUploadCaseForDoctor } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL');
  const [showImportModal, setShowImportModal] = useState(false);
  
  // Owner import form state
  const [targetDoctorId, setTargetDoctorId] = useState('');
  const [importTitle, setImportTitle] = useState('');
  const [importAyurvedicName, setImportAyurvedicName] = useState('');
  const [importModernName, setImportModernName] = useState('');
  const [importCategory, setImportCategory] = useState('Vatavyadhi');
  const [importPrakriti, setImportPrakriti] = useState<'Vata' | 'Pitta' | 'Kapha' | 'Vata-Pitta' | 'Pitta-Kapha' | 'Vata-Kapha' | 'Tridoshaja'>('Vata-Kapha');
  const [importComplaints, setImportComplaints] = useState('');
  const [importAyurvedicDiagnosis, setImportAyurvedicDiagnosis] = useState('');
  const [importTreatmentNotes, setImportTreatmentNotes] = useState('');

  const verifiedDoctors = doctors.filter(d => d.status === 'verified');

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetDoctorId) {
      alert('Please select a verified doctor to assign authorship.');
      return;
    }
    if (!importTitle.trim()) {
      alert('Please enter a clinical case title.');
      return;
    }

    try {
      ownerUploadCaseForDoctor(targetDoctorId, {
        title: importTitle,
        disease: {
          ayurvedicName: importAyurvedicName || 'Clinical Condition',
          modernName: importModernName,
          category: importCategory
        },
        assessment: {
          prakriti: importPrakriti,
          vikriti: 'Vata-Pitta',
          dosha: 'Vata',
          dushya: 'Ras, Rakta',
          agni: 'Visham Agni',
          ama: 'Nirama (Ama absent)',
          kostha: 'Krura'
        },
        history: {
          chiefComplaints: importComplaints || 'Clinical complaints documented by practitioner.',
          historyOfPresentIllness: 'Progressive symptoms managed with classical Ayurvedic line of treatment.',
          investigations: []
        },
        diagnosis: {
          ayurvedicDiagnosis: importAyurvedicDiagnosis || importAyurvedicName || 'Ayurvedic Diagnosis',
          modernDiagnosis: importModernName,
          clinicalReasoning: 'Diagnosed based on Rogi Pariksha and classical Sushruta Nidana guidelines.'
        },
        personalNotes: {
          clinicalPearls: importTreatmentNotes || 'Sthanika Chikitsa accompanied by oral herbal supplements.'
        }
      });

      alert('Clinical Case successfully imported and assigned full authorship credit to the selected doctor!');
      setShowImportModal(false);
      setImportTitle('');
      setImportAyurvedicName('');
      setImportModernName('');
      setImportComplaints('');
      setImportAyurvedicDiagnosis('');
      setImportTreatmentNotes('');
    } catch (err: any) {
      alert(err.message || 'Error importing case.');
    }
  };

  const specialties = ['ALL', 'Kayachikitsa', 'Panchakarma', 'Shalya Tantra', 'Kaumarbhritya', 'Shalakya Tantra'];

  const clinicalCases = cases || [];

  const filteredCases = clinicalCases.filter(c => {
    const authorName = c.doctorName || '';
    const chiefComplaint = c.history?.chiefComplaints || '';
    const ayurvedicDiag = c.diagnosis?.ayurvedicDiagnosis || '';
    const category = c.disease?.category || c.doctorSpecialization || '';

    const matchesSearch = 
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chiefComplaint.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ayurvedicDiag.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSpecialty = specialtyFilter === 'ALL' || category.toLowerCase().includes(specialtyFilter.toLowerCase());

    return matchesSearch && matchesSpecialty;
  });

  const handleApproveCase = (id: string, title: string) => {
    approveCase(id);
    addAuditLog('CASE_APPROVED_BY_OWNER', 'CASE', 'INFO', `Clinical case "${title}" approved for repository index.`);
    alert(`Case "${title}" published to public peer registry.`);
  };

  const handleArchiveCase = (id: string, title: string) => {
    toggleArchiveCase(id);
    addAuditLog('CASE_ARCHIVED_BY_OWNER', 'CASE', 'WARN', `Clinical case "${title}" moved to archive.`);
    alert(`Case "${title}" archive status toggled.`);
  };

  const handleDeleteCase = (id: string, title: string) => {
    if (confirm(`Are you sure you want to permanently delete case "${title}"?`)) {
      deleteCase(id);
      addAuditLog('CASE_DELETED_BY_OWNER', 'CASE', 'CRITICAL', `Clinical case "${title}" permanently removed.`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-indigo-700" />
            Clinical Evidence Case Repository Moderation
          </h2>
          <p className="text-xs text-slate-500">
            Audit peer-submitted Ayurvedic case reports, treatment protocols, and botanical formula formulations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowImportModal(true)}
            className="px-4 py-2 bg-[#064E3B] hover:bg-[#047857] text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            Owner Import Tool (On Behalf of Doctor)
          </button>
          <span className="px-3 py-1 bg-indigo-50 text-indigo-800 text-xs font-bold rounded-xl border border-indigo-200">
            Total Indexed Cases: {clinicalCases.length}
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
            placeholder="Search case title, diagnosis, author..."
            className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="text-xs font-bold text-slate-600 shrink-0">Specialty:</span>
          {specialties.map((sp) => (
            <button
              key={sp}
              onClick={() => setSpecialtyFilter(sp)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl shrink-0 transition ${
                specialtyFilter === sp
                  ? 'bg-indigo-800 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sp}
            </button>
          ))}
        </div>
      </div>

      {/* Cases List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Case Title & Specialty</th>
                <th className="p-4">Author Practitioner</th>
                <th className="p-4">Ayurvedic Diagnosis & Prakriti</th>
                <th className="p-4">Metrics</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCases.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-4">
                    <div className="font-bold text-slate-900 line-clamp-1">{c.title}</div>
                    <div className="text-[10px] text-indigo-700 font-semibold">{c.disease?.category || c.doctorSpecialization || 'Ayurveda'}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-slate-800">{c.doctorName}</div>
                    <div className="text-[10px] text-slate-400">{c.createdAt}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-mono text-slate-800 font-bold">{c.diagnosis?.ayurvedicDiagnosis || 'General'}</div>
                    <div className="text-[10px] text-amber-700 font-semibold">Prakriti: {c.assessment?.prakriti || 'N/A'}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-slate-700 font-bold">{c.stats?.likesCount || 0} Likes</div>
                    <div className="text-[10px] text-slate-400">{c.stats?.bookmarksCount || 0} Bookmarks</div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openCaseDetail(c.id)}
                        title="View Full Case Preview"
                        className="p-1.5 bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-800 rounded-lg transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleArchiveCase(c.id, c.title)}
                        title="Archive Case"
                        className="p-1.5 bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 rounded-lg transition"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCase(c.id, c.title)}
                        title="Delete Case"
                        className="p-1.5 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Owner Import Tool Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 rounded-xl text-emerald-800">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-serif text-slate-900">Owner Import Tool</h3>
                  <p className="text-xs text-slate-500">Publish clinical cases manually on behalf of verified practitioners</p>
                </div>
              </div>
              <button
                onClick={() => setShowImportModal(false)}
                className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleImportSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Target Practitioner (Full Credit Assigned)</label>
                <select
                  value={targetDoctorId}
                  onChange={(e) => setTargetDoctorId(e.target.value)}
                  required
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-600"
                >
                  <option value="">-- Choose Verified Doctor --</option>
                  {verifiedDoctors.map(d => (
                    <option key={d.id} value={d.id}>
                      Dr. {d.fullName} ({d.qualification} - {d.state}, {d.country})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Case Title</label>
                <input
                  type="text"
                  value={importTitle}
                  onChange={(e) => setImportTitle(e.target.value)}
                  placeholder="e.g. Management of Gridhrasi (Sciatica) with Kati Basti"
                  required
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Ayurvedic Disease Name</label>
                  <input
                    type="text"
                    value={importAyurvedicName}
                    onChange={(e) => setImportAyurvedicName(e.target.value)}
                    placeholder="e.g. Gridhrasi (Vata-Kapha)"
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Modern Equivalent</label>
                  <input
                    type="text"
                    value={importModernName}
                    onChange={(e) => setImportModernName(e.target.value)}
                    placeholder="e.g. Sciatica / L4-L5 Radiculopathy"
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={importCategory}
                    onChange={(e) => setImportCategory(e.target.value)}
                    placeholder="e.g. Vatavyadhi"
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Patient Prakriti</label>
                  <select
                    value={importPrakriti}
                    onChange={(e: any) => setImportPrakriti(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 outline-none"
                  >
                    <option value="Vata">Vata</option>
                    <option value="Pitta">Pitta</option>
                    <option value="Kapha">Kapha</option>
                    <option value="Vata-Pitta">Vata-Pitta</option>
                    <option value="Pitta-Kapha">Pitta-Kapha</option>
                    <option value="Vata-Kapha">Vata-Kapha</option>
                    <option value="Tridoshaja">Tridoshaja</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Chief Complaints & Clinical Presentation</label>
                <textarea
                  value={importComplaints}
                  onChange={(e) => setImportComplaints(e.target.value)}
                  rows={2}
                  placeholder="Neuralgic radiating pain from back to leg..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 outline-none resize-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Treatment Line & Clinical Pearls</label>
                <textarea
                  value={importTreatmentNotes}
                  onChange={(e) => setImportTreatmentNotes(e.target.value)}
                  rows={2}
                  placeholder="Kati Basti with Sahacharadi Taila, Trayodashanga Guggulu..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 outline-none resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#064E3B] hover:bg-[#047857] text-white font-bold transition shadow-md flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  Import & Publish Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
