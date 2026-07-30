import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ShieldCheck, 
  Bookmark, 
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
  Lock,
  ExternalLink,
  Award,
  CornerDownRight,
  ImageIcon
} from 'lucide-react';

interface ThreadedComment {
  id: string;
  parentId?: string;
  doctorId: string;
  doctorName: string;
  doctorQualification: string;
  doctorAvatar?: string;
  date: string;
  text: string;
  isPrivateQuestion?: boolean;
}

export const CaseDetailView: React.FC = () => {
  const { cases, selectedCaseId, openDoctorProfile, bookmarks, toggleBookmark, addComment, currentUser, setActiveTab } = useApp();

  const clinicalCase = cases.find(c => c.id === selectedCaseId) || cases[0];

  // Local state for threaded comments to support YouTube/Reddit style nested replies
  const [commentText, setCommentText] = useState('');
  const [isPrivateQuestion, setIsPrivateQuestion] = useState(false);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  
  // Initialize local comments from case comments with support for thread parenting
  const [localComments, setLocalComments] = useState<ThreadedComment[]>(() => {
    if (!clinicalCase || !clinicalCase.comments) return [];
    return clinicalCase.comments.map(c => ({
      ...c,
      parentId: undefined
    }));
  });

  // Image load error handling for disease image
  const [imageError, setImageError] = useState(false);

  if (!clinicalCase) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] py-16 px-4 text-center">
        <p className="text-sm font-semibold text-[#333333]">Case study report not found.</p>
        <button onClick={() => setActiveTab('search')} className="mt-4 px-6 py-2 bg-[#333333] text-white text-xs font-semibold rounded-lg cursor-pointer">
          Back to Case Repository
        </button>
      </div>
    );
  }

  const isBookmarked = bookmarks.includes(clinicalCase.id);

  // Handle posting a new top-level comment
  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newComment: ThreadedComment = {
      id: `comm-${Date.now()}`,
      doctorId: currentUser?.id || 'doc-guest',
      doctorName: currentUser?.fullName || 'Dr. Verified Practitioner',
      doctorQualification: currentUser?.qualification || 'BAMS',
      doctorAvatar: currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
      date: new Date().toISOString().split('T')[0],
      text: commentText.trim(),
      isPrivateQuestion
    };

    setLocalComments(prev => [newComment, ...prev]);
    addComment(clinicalCase.id, commentText, isPrivateQuestion);
    setCommentText('');
  };

  // Handle posting a nested reply
  const handlePostReply = (parentId: string) => {
    if (!replyText.trim()) return;

    const newReply: ThreadedComment = {
      id: `reply-${Date.now()}`,
      parentId,
      doctorId: currentUser?.id || 'doc-guest',
      doctorName: currentUser?.fullName || 'Dr. Verified Practitioner',
      doctorQualification: currentUser?.qualification || 'BAMS',
      doctorAvatar: currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
      date: new Date().toISOString().split('T')[0],
      text: replyText.trim()
    };

    setLocalComments(prev => [...prev, newReply]);
    setReplyText('');
    setReplyingToId(null);
  };

  // Separate top-level comments and child replies
  const topLevelComments = localComments.filter(c => !c.parentId);
  const getRepliesForComment = (parentId: string) => localComments.filter(c => c.parentId === parentId);

  // Disease Image source with fallbacks
  const diseaseImgSrc = clinicalCase.disease?.imageUrl || 
    (clinicalCase.outcome?.beforeImageUrls && clinicalCase.outcome.beforeImageUrls[0]) || 
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800';

  const diseaseImageUrl = clinicalCase.disease?.imageUrl || '';

  // Real Lab Report / X-ray / PDF File URL strictly bound to case payload (strictly decoupled from disease image)
  const rawLabReportCandidate = 
    (clinicalCase as any).labReportUrl || 
    (clinicalCase as any).lab_report_image || 
    (clinicalCase as any).labReportImage || 
    clinicalCase.history?.investigations?.[0]?.fileUrl || 
    clinicalCase.history?.investigations?.[0]?.url || 
    clinicalCase.attachments?.find(att => att.url || att.fileUrl)?.url || 
    clinicalCase.attachments?.find(att => att.url || att.fileUrl)?.fileUrl || 
    null;

  const realLabReportUrl = (
    rawLabReportCandidate && 
    typeof rawLabReportCandidate === 'string' &&
    rawLabReportCandidate.trim() !== '' && 
    rawLabReportCandidate !== diseaseImageUrl && 
    rawLabReportCandidate !== diseaseImgSrc
  ) ? rawLabReportCandidate : null;

  const realLabReportFileName = 
    clinicalCase.history?.investigations?.[0]?.fileName || 
    clinicalCase.history?.investigations?.[0]?.title || 
    clinicalCase.attachments?.[0]?.fileName || 
    clinicalCase.attachments?.[0]?.name || 
    'Diagnostic Report';

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Subtle Geometric / Curve Watermark Background */}
      <div className="absolute inset-0 pointer-events-none opacity-25 z-0 overflow-hidden">
        <svg className="w-full h-full text-slate-300" viewBox="0 0 1000 1000" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M-100 200 C 300 100, 700 500, 1100 300" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" />
          <path d="M-100 600 C 400 400, 600 800, 1100 700" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="850" cy="200" r="180" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      <div className="max-w-6xl mx-auto space-y-6 relative z-10">
        
        {/* Navigation Bar & Quick Action Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
          <button
            onClick={() => setActiveTab('search')}
            className="text-xs font-semibold text-[#333333] hover:text-black flex items-center gap-2 cursor-pointer transition"
          >
            <ArrowLeft className="w-4 h-4 text-[#333333]" />
            <span>Back to Case Repository</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => toggleBookmark(clinicalCase.id)}
              className={`px-4 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                isBookmarked
                  ? 'bg-[#333333] text-white border-[#333333]'
                  : 'bg-white text-[#333333] border-[#EAEAEA] hover:bg-[#F8F9FA]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isBookmarked ? 'Bookmarked' : 'Save Bookmark'}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-lg bg-white border border-[#EAEAEA] text-xs font-semibold text-[#333333] hover:bg-[#F8F9FA] flex items-center gap-1.5 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#333333]" />
              <span>Print Report</span>
            </button>
          </div>
        </div>

        {/* HEADER SECTION - Two Column Layout (Text + Disease Image) */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column (Text Details & Doctor Info) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#F0F0F0] text-[#333333] text-xs font-semibold border border-[#E0E0E0]">
                  {clinicalCase.disease?.category || 'Ayurvedic Therapeutics'}
                </span>

                <span className="px-3 py-1 rounded-full bg-[#F0F0F0] text-[#333333] text-xs font-semibold flex items-center gap-1.5 border border-[#E0E0E0]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#333333]" />
                  {clinicalCase.outcome?.outcomeCategory || 'Complete Recovery'}
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#333333] tracking-tight leading-snug">
                  {clinicalCase.disease?.ayurvedicName || clinicalCase.title}
                </h1>
                {clinicalCase.disease?.modernName && (
                  <p className="text-sm sm:text-base text-[#666666] font-medium mt-1">
                    Modern Equivalent: {clinicalCase.disease.modernName}
                  </p>
                )}
              </div>

              {/* Doctor Details & Metadata */}
              <div className="pt-4 border-t border-[#EAEAEA] flex items-center justify-between flex-wrap gap-4 text-xs text-[#666666]">
                <div className="flex items-center gap-3">
                  <img
                    src={clinicalCase.doctorAvatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400'}
                    alt={clinicalCase.doctorName}
                    className="w-10 h-10 rounded-full object-cover border border-[#E0E0E0] shrink-0"
                  />
                  <div>
                    <button 
                      onClick={() => openDoctorProfile(clinicalCase.doctorId)}
                      className="font-bold text-[#333333] hover:underline cursor-pointer flex items-center gap-1 text-sm text-left"
                    >
                      {clinicalCase.doctorName}
                      <ShieldCheck className="w-4 h-4 text-[#333333]" />
                    </button>
                    <p className="text-[#666666] text-xs">
                      {clinicalCase.doctorQualification} {clinicalCase.doctorSpecialization ? `(${clinicalCase.doctorSpecialization})` : ''} • {clinicalCase.doctorLocation || 'Verified Specialist'}
                    </p>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <div>Published: <strong className="text-[#333333]">{clinicalCase.createdAt}</strong></div>
                </div>
              </div>
            </div>

            {/* Right Column (Disease Image - 16:9 Aspect Ratio) */}
            <div className="lg:col-span-5">
              <div className="aspect-video w-full rounded-xl overflow-hidden border border-[#EAEAEA] bg-[#F8F9FA] relative group shadow-sm flex items-center justify-center">
                {!imageError && diseaseImgSrc ? (
                  <img
                    src={diseaseImgSrc}
                    alt={clinicalCase.disease?.ayurvedicName || 'Clinical Case Visual'}
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-1.02"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-center text-[#777777] space-y-2">
                    <ImageIcon className="w-10 h-10 text-[#AAAAAA]" />
                    <span className="text-xs font-semibold text-[#555555]">Clinical Image Documentation</span>
                    <span className="text-[11px] text-[#888888]">Standardized Ayurvedic Clinical Archive</span>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* CARD 1: Patient Details */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-7 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#333333] pb-2 border-b border-[#EAEAEA] flex items-center gap-2">
            <User className="w-4 h-4 text-[#333333]" />
            <span>1. Patient Details & Demographics</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5 text-xs">
            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Age</span>
              <span className="font-semibold text-[#333333] text-sm">{clinicalCase.patient?.age || 'N/A'} Yrs</span>
            </div>

            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Gender</span>
              <span className="font-semibold text-[#333333] text-sm">{clinicalCase.patient?.gender || 'N/A'}</span>
            </div>

            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Occupation</span>
              <span className="font-semibold text-[#333333] text-xs truncate block">{clinicalCase.patient?.occupation || 'N/A'}</span>
            </div>

            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Height</span>
              <span className="font-semibold text-[#333333] text-sm">{clinicalCase.patient?.heightCm || 'N/A'} cm</span>
            </div>

            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Weight</span>
              <span className="font-semibold text-[#333333] text-sm">{clinicalCase.patient?.weightKg || 'N/A'} kg</span>
            </div>

            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Calculated BMI</span>
              <span className="font-bold text-[#333333] text-sm">{clinicalCase.patient?.bmi || 'N/A'} kg/m²</span>
            </div>
          </div>
        </div>

        {/* CARD 2: Ayurvedic Assessment (Samprapti & Roga Marga completely removed) */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-7 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#333333] pb-2 border-b border-[#EAEAEA] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#333333]" />
            <span>2. Ayurvedic Assessment</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-xs">
            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Deha Prakriti</span>
              <span className="font-bold text-[#333333] text-sm">{clinicalCase.assessment?.prakriti || 'N/A'}</span>
            </div>

            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Primary Dosha</span>
              <span className="font-semibold text-[#333333] text-xs">{clinicalCase.assessment?.dosha || 'N/A'}</span>
            </div>

            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Agni Status</span>
              <span className="font-semibold text-[#333333] text-xs">{clinicalCase.assessment?.agni || 'N/A'}</span>
            </div>

            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Ama Presence</span>
              <span className="font-semibold text-[#333333] text-xs">{clinicalCase.assessment?.ama || 'N/A'}</span>
            </div>

            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Kostha</span>
              <span className="font-semibold text-[#333333] text-xs">{clinicalCase.assessment?.kostha || 'N/A'}</span>
            </div>

            <div className="p-3.5 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
              <span className="text-[#777777] block text-[10px] font-bold uppercase">Dushya</span>
              <span className="font-semibold text-[#333333] text-xs">{clinicalCase.assessment?.dushya || 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* CARD 3: Clinical History */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-7 shadow-sm space-y-4 text-xs">
          <h2 className="text-base font-bold text-[#333333] pb-2 border-b border-[#EAEAEA] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#333333]" />
            <span>3. Clinical History</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1.5">
              <span className="font-bold text-[#333333] block text-xs">Chief Complaints</span>
              <p className="text-[#555555] leading-relaxed">{clinicalCase.history?.chiefComplaints || 'N/A'}</p>
            </div>

            <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1.5">
              <span className="font-bold text-[#333333] block text-xs">History of Present Illness (HPI)</span>
              <p className="text-[#555555] leading-relaxed">{clinicalCase.history?.historyOfPresentIllness || 'N/A'}</p>
            </div>

            <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1.5">
              <span className="font-bold text-[#333333] block text-xs">Past History</span>
              <p className="text-[#555555] leading-relaxed">{clinicalCase.history?.pastHistory || 'No significant past medical history.'}</p>
            </div>

            <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1.5">
              <span className="font-bold text-[#333333] block text-xs">Family History</span>
              <p className="text-[#555555] leading-relaxed">{clinicalCase.history?.familyHistory || 'No hereditary factors reported.'}</p>
            </div>
          </div>
        </div>

        {/* CARD 4: Lab Reports & Imaging */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-7 shadow-sm space-y-4 text-xs">
          <h2 className="text-base font-bold text-[#333333] pb-2 border-b border-[#EAEAEA] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#333333]" />
            <span>4. Lab Reports & Imaging</span>
          </h2>

          <div className="space-y-4">
            {realLabReportUrl ? (
              <div className="space-y-3">
                {/* Inline Lab Report / X-Ray Image or Document Card */}
                {(realLabReportUrl.startsWith('data:image') || realLabReportUrl.match(/\.(jpg|jpeg|png|webp|gif)($|\?)/i) || (clinicalCase as any).lab_report_image) ? (
                  <div 
                    className="w-full flex justify-center items-center bg-[#F8F9FA] overflow-hidden" 
                    style={{ maxWidth: '100%', maxHeight: '600px', borderRadius: '8px', border: '1px solid #EAEAEA' }}
                  >
                    <img
                      src={realLabReportUrl}
                      alt={realLabReportFileName}
                      className="w-full h-auto object-contain"
                      style={{ maxWidth: '100%', maxHeight: '600px', objectFit: 'contain', borderRadius: '8px' }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                ) : (
                  <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 text-blue-600">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-[#333333]">{realLabReportFileName}</p>
                        <p className="text-[11px] text-[#777777]">Uploaded Diagnostic Report Document</p>
                      </div>
                    </div>

                    <a
                      href={realLabReportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-[#333333] hover:bg-[#1A1A1A] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition"
                    >
                      <span>View File</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                <div className="flex justify-end">
                  <a
                    href={realLabReportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:text-blue-800 font-semibold inline-flex items-center gap-1 transition"
                  >
                    <span>Open full size attachment</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="p-8 bg-[#F8F9FA] rounded-xl border border-dashed border-[#E0E0E0] text-center space-y-2">
                <FileText className="w-8 h-8 text-[#999999] mx-auto" />
                <p className="text-xs font-semibold text-[#555555]">No lab reports or imaging provided for this case.</p>
                <p className="text-[11px] text-[#888888]">No radiological images or laboratory reports were attached to this case submission.</p>
              </div>
            )}

            {/* Lab report notes */}
            {clinicalCase.history?.investigations?.[0]?.title && (
              <div className="p-4 bg-[#F8F9FA] rounded-xl border border-[#EAEAEA] space-y-1">
                <span className="font-bold text-[#333333] block text-xs">Lab Report Notes & Observations</span>
                <p className="text-[#555555] leading-relaxed">
                  {clinicalCase.history.investigations[0].title}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* CARD 5: Comprehensive Treatment Plan */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-7 shadow-sm space-y-6 text-xs">
          <h2 className="text-base font-bold text-[#333333] pb-2 border-b border-[#EAEAEA] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#333333]" />
            <span>5. Comprehensive Treatment Plan</span>
          </h2>

          {/* Formulations Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#333333]">
              Prescribed Formulations ({clinicalCase.treatment?.medicines?.length || 0})
            </h3>

            <div className="overflow-x-auto border border-[#EAEAEA] rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F9FA] text-[#333333] font-bold border-b border-[#EAEAEA]">
                  <tr>
                    <th className="p-3">Formulation Name</th>
                    <th className="p-3">Dosage & Form</th>
                    <th className="p-3">Timing & Anupana</th>
                    <th className="p-3">Duration</th>
                    <th className="p-3">Prescription Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA] text-[#555555]">
                  {clinicalCase.treatment?.medicines?.map((m) => (
                    <tr key={m.id} className="hover:bg-[#F8F9FA] transition">
                      <td className="p-3 font-semibold text-[#333333]">{m.medicineName}</td>
                      <td className="p-3">{m.dosage} ({m.dosageForm})</td>
                      <td className="p-3">{m.timing} with <strong className="text-[#333333]">{m.anupana}</strong></td>
                      <td className="p-3">{m.duration}</td>
                      <td className="p-3">{m.reasonForPrescription}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Panchakarma Procedures Section if any */}
          {clinicalCase.treatment?.panchakarma && clinicalCase.treatment.panchakarma.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-[#EAEAEA]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#333333]">
                Panchakarma Procedures ({clinicalCase.treatment.panchakarma.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {clinicalCase.treatment.panchakarma.map((pk) => (
                  <div key={pk.id} className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                    <div className="flex items-center justify-between font-bold text-[#333333]">
                      <span>{pk.procedure}</span>
                      <span className="text-[11px] font-semibold text-[#666666]">{pk.duration}</span>
                    </div>
                    <p className="text-[#666666]"><strong>Materials:</strong> {pk.materialsUsed}</p>
                    <p className="text-[#666666]"><strong>Observations:</strong> {pk.observations}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* CARD 6: Follow-up & Outcomes */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-7 shadow-sm space-y-5 text-xs">
          <h2 className="text-base font-bold text-[#333333] pb-2 border-b border-[#EAEAEA] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#333333]" />
            <span>6. Clinical Follow-up Logs & Outcomes</span>
          </h2>

          {/* Chronological Follow-ups */}
          <div className="space-y-3">
            {clinicalCase.followUps?.map((fu, idx) => (
              <div key={fu.id} className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-2">
                <div className="flex items-center justify-between font-bold text-[#333333]">
                  <span>Follow-Up Entry #{idx + 1} ({fu.date})</span>
                  <span className="px-2.5 py-1 rounded-full bg-white border border-[#EAEAEA] text-[#333333] font-semibold text-[11px]">
                    {fu.improvementPercent}% Improvement
                  </span>
                </div>
                <p className="text-[#555555]">{fu.symptoms}</p>
                {fu.changesInMedicines && <p className="text-[#666666]"><strong>Medicine Adjustments:</strong> {fu.changesInMedicines}</p>}
                {fu.doctorNotes && <p className="text-[#666666]"><strong>Doctor Notes:</strong> {fu.doctorNotes}</p>}
              </div>
            ))}
          </div>

          {/* Functional Recovery Description Highlighted Text Box */}
          <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1.5 mt-4">
            <span className="font-bold text-[#333333] block text-xs">Functional Recovery Description</span>
            <p className="text-[#333333] font-medium leading-relaxed">
              {clinicalCase.outcome?.functionalImprovement || 'Patient achieved complete functional mobility and relief from chronic symptoms during daily activities.'}
            </p>
          </div>
        </div>

        {/* CARD 7: Doctor's Clinical Pearls */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-7 shadow-sm space-y-3 text-xs">
          <h2 className="text-base font-bold text-[#333333] pb-2 border-b border-[#EAEAEA] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#333333]" />
            <span>7. Doctor's Clinical Pearls & Notes</span>
          </h2>

          <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA]">
            <p className="text-[#333333] leading-relaxed font-normal italic">
              "{clinicalCase.personalNotes?.clinicalPearls || clinicalCase.personalNotes?.privateDoctorNotes || 'Ensuring proper Anupana and post-procedural Pathya adherence accelerates recovery in chronic Vata disorders.'}"
            </p>
          </div>
        </div>

        {/* SECTION 8: Peer Clinical Discussion (YouTube-Style Threaded Comment System) */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
            <h3 className="text-base sm:text-lg font-bold text-[#333333] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#333333]" />
              <span>Peer Clinical Discussion ({localComments.length})</span>
            </h3>
            <span className="text-xs text-[#777777] font-medium">Visible to all verified practitioners</span>
          </div>

          {/* Top Level Comment Input Form */}
          {currentUser?.status === 'verified' ? (
            <form onSubmit={handlePostComment} className="space-y-3">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Ask a question or share a clinical observation..."
                rows={3}
                className="w-full p-3.5 rounded-xl border border-[#EAEAEA] text-xs text-[#333333] outline-none focus:border-[#333333] focus:ring-1 focus:ring-[#333333] bg-[#F8F9FA] placeholder-[#999999] transition"
              />
              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#333333] hover:bg-[#1A1A1A] text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Question</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] text-xs text-[#555555] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#777777]" />
              <span>Discussion & clinical Q&A privileges are unlocked for verified doctors.</span>
            </div>
          )}

          {/* Threaded Comments List */}
          <div className="space-y-4 pt-2">
            {topLevelComments.length === 0 ? (
              <p className="text-xs text-[#777777] py-2 italic">No clinical observations posted yet. Be the first to start the discussion.</p>
            ) : (
              topLevelComments.map((comm) => {
                const childReplies = getRepliesForComment(comm.id);

                return (
                  <div key={comm.id} className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] text-xs space-y-3">
                    
                    {/* Top Level Comment Header */}
                    <div className="flex items-center justify-between font-semibold">
                      <div className="flex items-center gap-2.5">
                        <img 
                          src={comm.doctorAvatar || "https://images.unsplash.com/photo-1594824813566-7885a3961afd?auto=format&fit=crop&q=80&w=400"} 
                          alt={comm.doctorName} 
                          className="w-7 h-7 rounded-full object-cover border border-[#E0E0E0]" 
                        />
                        <span className="text-[#333333] font-bold">{comm.doctorName} ({comm.doctorQualification})</span>
                      </div>
                      <span className="text-[11px] text-[#888888] font-normal">{comm.date}</span>
                    </div>

                    {/* Comment Text */}
                    <p className="text-[#444444] leading-relaxed">{comm.text}</p>

                    {/* Reply Action Button */}
                    <div className="flex items-center gap-4 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingToId(replyingToId === comm.id ? null : comm.id);
                          setReplyText('');
                        }}
                        className="text-xs font-semibold text-[#666666] hover:text-[#333333] flex items-center gap-1 cursor-pointer transition"
                      >
                        <CornerDownRight className="w-3.5 h-3.5" /> Reply
                      </button>
                    </div>

                    {/* Inline Reply Form */}
                    {replyingToId === comm.id && (
                      <div className="mt-3 pt-3 border-t border-[#EAEAEA] space-y-2">
                        <textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a reply..."
                          rows={2}
                          className="w-full p-2.5 rounded-lg border border-[#EAEAEA] text-xs text-[#333333] bg-white outline-none focus:border-[#333333]"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setReplyingToId(null)}
                            className="px-3 py-1.5 rounded-lg border border-[#EAEAEA] text-xs font-semibold text-[#666666] hover:bg-[#E0E0E0] transition cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePostReply(comm.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#333333] hover:bg-[#1A1A1A] text-white text-xs font-semibold transition cursor-pointer"
                          >
                            Submit Reply
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Nested Replies (Indented YouTube/Reddit style thread) */}
                    {childReplies.length > 0 && (
                      <div className="ml-4 sm:ml-8 border-l-2 border-[#E0E0E0] pl-4 space-y-3 mt-3">
                        {childReplies.map((reply) => (
                          <div key={reply.id} className="p-3 rounded-lg bg-white border border-[#EAEAEA] text-xs space-y-1.5">
                            <div className="flex items-center justify-between font-semibold">
                              <div className="flex items-center gap-2">
                                <img 
                                  src={reply.doctorAvatar || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400"} 
                                  alt={reply.doctorName} 
                                  className="w-6 h-6 rounded-full object-cover border border-[#E0E0E0]" 
                                />
                                <span className="text-[#333333] font-bold">{reply.doctorName} ({reply.doctorQualification})</span>
                              </div>
                              <span className="text-[10px] text-[#888888] font-normal">{reply.date}</span>
                            </div>
                            <p className="text-[#444444] leading-relaxed">{reply.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
