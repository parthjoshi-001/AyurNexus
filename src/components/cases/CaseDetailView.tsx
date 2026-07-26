import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ShieldCheck, 
  Bookmark, 
  Share2, 
  Printer, 
  User, 
  Activity, 
  Calendar, 
  FileText, 
  CheckCircle2, 
  Send, 
  ArrowLeft, 
  MessageSquare, 
  Sparkles,
  Award,
  Download,
  Lock,
  ExternalLink
} from 'lucide-react';

export const CaseDetailView: React.FC = () => {
  const { cases, selectedCaseId, openDoctorProfile, bookmarks, toggleBookmark, addComment, currentUser, setActiveTab } = useApp();

  const [commentText, setCommentText] = useState('');
  const [isPrivateQuestion, setIsPrivateQuestion] = useState(false);

  const clinicalCase = cases.find(c => c.id === selectedCaseId) || cases[0];

  if (!clinicalCase) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] py-16 px-4 text-center">
        <p className="text-sm font-bold text-[#1C1917]">Case study not found.</p>
        <button onClick={() => setActiveTab('search')} className="mt-4 px-4 py-2 bg-[#064E3B] text-white text-xs rounded-xl">Back to Search</button>
      </div>
    );
  }

  const isBookmarked = bookmarks.includes(clinicalCase.id);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(clinicalCase.id, commentText, isPrivateQuestion);
    setCommentText('');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Back navigation & Quick Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            onClick={() => setActiveTab('search')}
            className="text-xs font-bold text-[#064E3B] hover:underline flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Case Repository
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleBookmark(clinicalCase.id)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                isBookmarked
                  ? 'bg-[#D4AF37] text-white border-[#D4AF37]'
                  : 'bg-white text-[#1C1917] border-[#E8E2D8] hover:bg-[#F4F0EA]'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>{isBookmarked ? 'Bookmarked' : 'Save Bookmark'}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E8E2D8] text-xs font-bold text-[#1C1917] hover:bg-[#F4F0EA] flex items-center gap-1.5 transition"
            >
              <Printer className="w-4 h-4 text-[#064E3B]" />
              <span>Print Clinical Case</span>
            </button>
          </div>
        </div>

        {/* Hero Title Header */}
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-[#064E3B]/10 text-[#064E3B] text-xs font-bold uppercase tracking-wider">
              {clinicalCase.disease.category}
            </span>

            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {clinicalCase.outcome.outcomeCategory}
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] leading-snug">
            {clinicalCase.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#F4F0EA] text-xs text-[#78716C]">
            <div className="flex items-center gap-3">
              <img
                src={clinicalCase.doctorAvatar}
                alt={clinicalCase.doctorName}
                className="w-10 h-10 rounded-full object-cover border-2 border-[#D4AF37]"
              />
              <div>
                <div 
                  onClick={() => openDoctorProfile(clinicalCase.doctorId)}
                  className="font-bold text-[#1C1917] hover:text-[#064E3B] cursor-pointer flex items-center gap-1 text-sm"
                >
                  {clinicalCase.doctorName} <ShieldCheck className="w-4 h-4 text-[#047857]" />
                </div>
                <div>{clinicalCase.doctorQualification} ({clinicalCase.doctorSpecialization}) • {clinicalCase.doctorLocation}</div>
              </div>
            </div>

            <div className="text-right">
              <div>Published: <strong className="text-[#1C1917]">{clinicalCase.createdAt}</strong></div>
              <div>Views: <strong className="text-[#064E3B]">{clinicalCase.stats.views}</strong></div>
            </div>
          </div>
        </div>

        {/* Section 1: Patient Parameters */}
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 shadow-sm space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8] flex items-center gap-2">
            <User className="w-5 h-5 text-[#064E3B]" />
            <span>1. Patient Demographics & Physical Parameters</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">Age & Gender</span>
              <span className="font-bold text-[#1C1917]">{clinicalCase.patient.age} Yrs / {clinicalCase.patient.gender}</span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">BMI</span>
              <span className="font-bold text-[#064E3B]">{clinicalCase.patient.bmi} kg/m² ({clinicalCase.patient.heightCm}cm / {clinicalCase.patient.weightKg}kg)</span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">Occupation</span>
              <span className="font-bold text-[#1C1917]">{clinicalCase.patient.occupation}</span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">Geography</span>
              <span className="font-bold text-[#1C1917]">{clinicalCase.patient.region}</span>
            </div>
          </div>
        </div>

        {/* Section 2: Ayurvedic Assessment Matrix */}
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 shadow-sm space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8] flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#D4AF37]" />
            <span>2. Ayurvedic Assessment (Ashtavidha & Dashavidha Pariksha)</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">Prakriti</span>
              <span className="font-bold text-[#064E3B]">{clinicalCase.assessment.prakriti}</span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">Dosha Involvement</span>
              <span className="font-bold text-[#1C1917]">{clinicalCase.assessment.dosha}</span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">Agni Status</span>
              <span className="font-bold text-[#1C1917]">{clinicalCase.assessment.agni}</span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">Ama Status</span>
              <span className="font-bold text-[#1C1917]">{clinicalCase.assessment.ama}</span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">Kostha</span>
              <span className="font-bold text-[#1C1917]">{clinicalCase.assessment.kostha}</span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">Dushya</span>
              <span className="font-bold text-[#1C1917]">{clinicalCase.assessment.dushya}</span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">Srotas Affected</span>
              <span className="font-bold text-[#1C1917]">{clinicalCase.assessment.srotas}</span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8]">
              <span className="text-[#78716C] block text-[10px] font-bold uppercase">Roga Marga</span>
              <span className="font-bold text-[#1C1917]">{clinicalCase.assessment.rogaMarga}</span>
            </div>
          </div>

          <div className="p-4 bg-[#F4F0EA] rounded-xl border border-[#E8E2D8] text-xs space-y-1">
            <span className="font-bold text-[#064E3B] uppercase text-[10px]">Samprapti (Ayurvedic Pathology Mechanism)</span>
            <p className="text-[#1C1917] leading-relaxed">{clinicalCase.assessment.samprapti}</p>
          </div>
        </div>

        {/* Section 3 & 4: History & Diagnosis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 shadow-sm space-y-3 text-xs">
            <h3 className="font-serif text-base font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8]">3. History & Complaints</h3>
            <div>
              <span className="font-bold text-[#064E3B]">Chief Complaints:</span>
              <p className="mt-1 text-[#57534E] leading-relaxed">{clinicalCase.history.chiefComplaints}</p>
            </div>
            <div>
              <span className="font-bold text-[#064E3B]">HPI:</span>
              <p className="mt-1 text-[#57534E] leading-relaxed">{clinicalCase.history.historyOfPresentIllness}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 shadow-sm space-y-3 text-xs">
            <h3 className="font-serif text-base font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8]">4. Diagnostic Formulation</h3>
            <div>
              <span className="font-bold text-[#064E3B]">Ayurvedic Diagnosis:</span>
              <p className="mt-1 font-serif text-sm font-bold text-[#1C1917]">{clinicalCase.diagnosis.ayurvedicDiagnosis}</p>
            </div>
            <div>
              <span className="font-bold text-[#064E3B]">Modern Equivalent:</span>
              <p className="mt-1 font-semibold text-[#1C1917]">{clinicalCase.diagnosis.modernDiagnosis}</p>
            </div>
            <div>
              <span className="font-bold text-[#064E3B]">Clinical Reasoning:</span>
              <p className="mt-1 text-[#57534E] leading-relaxed">{clinicalCase.diagnosis.clinicalReasoning}</p>
            </div>
          </div>
        </div>

        {/* Section 5: Prescribed Treatment Timeline & Panchakarma */}
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 shadow-sm space-y-6">
          <h2 className="font-serif text-lg font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#064E3B]" />
            <span>5. Prescribed Treatment Timeline & Formulations</span>
          </h2>

          {/* Medicines Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">Oral Ayurvedic Formulations ({clinicalCase.treatment.medicines.length})</h3>
            <div className="overflow-x-auto border border-[#E8E2D8] rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#1C1917] font-bold border-b border-[#E8E2D8]">
                  <tr>
                    <th className="p-3">Medicine Name</th>
                    <th className="p-3">Dosage & Form</th>
                    <th className="p-3">Timing & Anupana</th>
                    <th className="p-3">Duration</th>
                    <th className="p-3">Prescription Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E2D8] text-[#57534E]">
                  {clinicalCase.treatment.medicines.map((m) => (
                    <tr key={m.id} className="hover:bg-[#FAF8F5]">
                      <td className="p-3 font-bold text-[#1C1917]">{m.medicineName}</td>
                      <td className="p-3">{m.dosage} ({m.dosageForm})</td>
                      <td className="p-3">{m.timing} with <strong className="text-[#064E3B]">{m.anupana}</strong></td>
                      <td className="p-3">{m.duration}</td>
                      <td className="p-3">{m.reasonForPrescription}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Panchakarma Table if any */}
          {clinicalCase.treatment.panchakarma.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-[#E8E2D8]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">Panchakarma Procedures ({clinicalCase.treatment.panchakarma.length})</h3>
              <div className="space-y-3">
                {clinicalCase.treatment.panchakarma.map((pk) => (
                  <div key={pk.id} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2D8] text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold text-[#1C1917]">
                      <span className="text-[#064E3B]">{pk.procedure}</span>
                      <span>Duration: {pk.duration} ({pk.timeOfDay})</span>
                    </div>
                    <p><strong>Materials Used:</strong> {pk.materialsUsed}</p>
                    <p className="text-[#57534E]"><strong>Observations:</strong> {pk.observations}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pathya / Apathya */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-4 border-t border-[#E8E2D8]">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
              <span className="font-bold text-emerald-900 uppercase text-[10px]">Pathya (Recommended Diet & Regimen)</span>
              <ul className="list-disc list-inside text-emerald-800 space-y-1">
                {clinicalCase.treatment.dietPathya.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
              <span className="font-bold text-rose-900 uppercase text-[10px]">Apathya (Contraindicated Diet)</span>
              <ul className="list-disc list-inside text-rose-800 space-y-1">
                {clinicalCase.treatment.dietApathya.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          </div>
        </div>

        {/* Section 6: Follow-Up Logs */}
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 shadow-sm space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#064E3B]" />
            <span>6. Clinical Follow-Up Logs ({clinicalCase.followUps.length})</span>
          </h2>

          <div className="space-y-3">
            {clinicalCase.followUps.map((fu, idx) => (
              <div key={fu.id} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2D8] text-xs space-y-2">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-[#064E3B]">Follow-Up #{idx + 1} — {fu.date}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    {fu.improvementPercent}% Improvement
                  </span>
                </div>
                <p className="text-[#1C1917]">{fu.symptoms}</p>
                <p className="text-[#78716C]"><strong>Medicine Changes:</strong> {fu.medicineChanges}</p>
                <p className="text-[#78716C]"><strong>Doctor Notes:</strong> {fu.doctorNotes}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 7: Objective Outcomes */}
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 shadow-sm space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#1C1917] pb-2 border-b border-[#E8E2D8] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#D4AF37]" />
            <span>7. Treatment Outcomes & Functional Recovery</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8] text-center space-y-1">
              <span className="text-[10px] font-bold text-[#78716C] uppercase">VAS Pain Score Drop</span>
              <div className="text-2xl font-serif font-bold text-[#064E3B]">
                {clinicalCase.outcome.painScoreBefore} / 10 → {clinicalCase.outcome.painScoreAfter} / 10
              </div>
            </div>

            <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#E8E2D8] text-center space-y-1 sm:col-span-2">
              <span className="text-[10px] font-bold text-[#78716C] uppercase">Functional Improvement</span>
              <div className="text-xs font-semibold text-[#1C1917] mt-1">
                {clinicalCase.outcome.functionalImprovement}
              </div>
            </div>
          </div>
        </div>

        {/* Section 8: Private Notes & Clinical Pearls */}
        <div className="bg-[#1C1917] text-white rounded-2xl p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-[#D4AF37] font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4" /> Doctor Clinical Pearls & Observations
          </div>
          <p className="text-xs text-[#D6D3D1] leading-relaxed">
            "{clinicalCase.personalNotes.clinicalPearls || clinicalCase.personalNotes.privateDoctorNotes}"
          </p>
        </div>

        {/* Section 9: Attachments */}
        {clinicalCase.attachments.length > 0 && (
          <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 shadow-sm space-y-3">
            <h3 className="font-serif text-base font-bold text-[#1C1917]">Attached Clinical Reports & Consent</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {clinicalCase.attachments.map(att => (
                <a
                  key={att.id}
                  href={att.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3.5 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] hover:bg-[#F4F0EA] transition flex items-center justify-between text-xs font-semibold text-[#1C1917]"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#064E3B]" />
                    <span>{att.name} ({att.size})</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-[#064E3B]" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Section 10: Discussion & Q&A for Verified Practitioners */}
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-[#E8E2D8] pb-3">
            <h3 className="font-serif text-lg font-bold text-[#1C1917] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#064E3B]" />
              <span>Peer Clinical Discussion ({clinicalCase.comments.length})</span>
            </h3>
            <span className="text-xs text-[#78716C]">Verified Doctors Only</span>
          </div>

          {/* Comment input form */}
          {currentUser?.status === 'verified' ? (
            <form onSubmit={handlePostComment} className="space-y-3">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Ask a question or share a clinical observation regarding this case report..."
                rows={3}
                className="w-full p-3 rounded-xl border border-[#E8E2D8] text-xs outline-none focus:ring-2 focus:ring-[#064E3B] bg-[#FAF8F5]"
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-[#57534E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPrivateQuestion}
                    onChange={(e) => setIsPrivateQuestion(e.target.checked)}
                    className="rounded text-[#064E3B]"
                  />
                  <span>Mark as Private Clinical Question to Uploader</span>
                </label>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-bold hover:bg-[#047857] transition flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Post Question
                </button>
              </div>
            </form>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-700" />
              <span>Discussion & clinical Q&A privileges are unlocked for verified doctors.</span>
            </div>
          )}

          {/* Comments list */}
          <div className="space-y-3 pt-2">
            {clinicalCase.comments.length === 0 ? (
              <p className="text-xs text-[#78716C] py-2">No clinical questions posted yet.</p>
            ) : (
              clinicalCase.comments.map((comm) => (
                <div key={comm.id} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2D8] text-xs space-y-2">
                  <div className="flex items-center justify-between font-bold">
                    <div className="flex items-center gap-2">
                      <img src={comm.doctorAvatar || "https://images.unsplash.com/photo-1594824813566-7885a3961afd?auto=format&fit=crop&q=80&w=400"} alt={comm.doctorName} className="w-6 h-6 rounded-full object-cover" />
                      <span className="text-[#1C1917]">{comm.doctorName} ({comm.doctorQualification})</span>
                    </div>
                    <span className="text-[10px] text-[#A8A29E] font-normal">{comm.date}</span>
                  </div>
                  <p className="text-[#57534E] leading-relaxed">{comm.text}</p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
