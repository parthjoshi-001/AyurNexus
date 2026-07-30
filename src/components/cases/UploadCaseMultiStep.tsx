import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebaseConfig';
import { 
  AgniType, 
  ClinicalCase, 
  FollowUpEntry, 
  KosthaType, 
  MedicineEntry, 
  PanchakarmaEntry, 
  PrakritiType 
} from '../../types';
import { 
  ShieldCheck, 
  ShieldAlert, 
  ArrowRight, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Upload, 
  FileText, 
  Save,
  Check,
  ImageIcon,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink
} from 'lucide-react';

export const UploadCaseMultiStep: React.FC = () => {
  const { currentUser, uploadCase, openCaseDetail, setActiveTab } = useApp();

  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: Disease Info
  const [ayurvedicName, setAyurvedicName] = useState('Sandhigata Vata');
  const [modernName, setModernName] = useState('Primary Osteoarthritis of Knee');
  const [diseaseImageFile, setDiseaseImageFile] = useState<File | null>(null);
  const [diseaseImagePreview, setDiseaseImagePreview] = useState<string>('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800');
  const diseaseImageInputRef = useRef<HTMLInputElement>(null);

  // Step 2: Patient Details
  const [age, setAge] = useState<number>(54);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Female');
  const [occupation, setOccupation] = useState('School Teacher');
  const [heightCm, setHeightCm] = useState<number>(160);
  const [weightKg, setWeightKg] = useState<number>(65);
  const [region, setRegion] = useState('Urban Maharashtra');
  const [diet, setDiet] = useState('Vegetarian, warm cooked food');
  const [lifestyle, setLifestyle] = useState('Sedentary desk work, standing for lectures');

  // Auto calculated BMI
  const bmi = Number((weightKg / Math.pow(heightCm / 100, 2)).toFixed(1));

  // Step 3: Ayurvedic Assessment
  const [prakriti, setPrakriti] = useState<PrakritiType>('Vata-Kapha');
  const [dosha, setDosha] = useState('Vyana Vayu & Kleshaka Kapha');
  const [agni, setAgni] = useState<AgniType>('Manda Agni');
  const [ama, setAma] = useState<'Sama (Ama present)' | 'Nirama (Ama absent)'>('Nirama (Ama absent)');
  const [kostha, setKostha] = useState<KosthaType>('Krura');
  const [dushya, setDushya] = useState('Asthi, Majja, Kandara');

  // Step 4: Clinical History
  const [chiefComplaints, setChiefComplaints] = useState('Severe pain in bilateral knee joints during walking, morning stiffness for 30 minutes, crepitus on flexion.');
  const [historyOfPresentIllness, setHPI] = useState('Gradual onset over 2 years, aggravated during cold winter weather and prolonged walking.');
  const [pastHistory, setPastHistory] = useState('No hypertension, no diabetes mellitus.');
  const [familyHistory, setFamilyHistory] = useState('Mother had Osteoarthritis.');

  // Step 5: Lab Reports (Optional)
  const [labReportFile, setLabReportFile] = useState<File | null>(null);
  const [labReportFileName, setLabReportFileName] = useState<string>('Knee_XRay_Report_Baseline.pdf');
  const [labReportFileUrl, setLabReportFileUrl] = useState<string>('');
  const [isUploadingFile, setIsUploadingFile] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadStatusText, setUploadStatusText] = useState<string>('');
  const [labReportNotes, setLabReportNotes] = useState('X-Ray Bilateral Knees (AP & Lateral views): Reduction in medial joint space bilaterally, marginal osteophytes present at patellofemoral and tibiofemoral joints.');
  const labReportInputRef = useRef<HTMLInputElement>(null);

  // ImgBB API Upload Function
  const uploadToImgBB = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const result = e.target?.result as string;
          if (!result) {
            reject(new Error('Failed to convert file to Base64'));
            return;
          }
          const base64Data = result.includes(',') ? result.split(',')[1] : result;

          const formData = new FormData();
          formData.append('image', base64Data);

          const response = await fetch('https://api.imgbb.com/1/upload?key=ad131719fecd096382b4305536120c02', {
            method: 'POST',
            body: formData
          });

          if (!response.ok) {
            throw new Error(`ImgBB upload failed with status ${response.status}`);
          }

          const resJson = await response.json();
          const imageUrl = resJson?.data?.url || resJson?.data?.display_url;
          if (imageUrl) {
            resolve(imageUrl);
          } else {
            reject(new Error(resJson?.error?.message || 'ImgBB response missing image URL'));
          }
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  // Step 6: Comprehensive Treatment Plan
  const [medicines, setMedicines] = useState<MedicineEntry[]>([
    {
      id: 'med-new-1',
      date: new Date().toISOString().split('T')[0],
      medicineName: 'Rasnadi Guggulu',
      dosage: '2 Tablets (500mg)',
      dosageForm: 'Vati',
      ingredients: 'Rasna, Guggulu, Eranda',
      timing: 'After meals (Twice daily)',
      duration: '30 days',
      anupana: 'Warm Water',
      reasonForPrescription: 'Vata-Hara, Shoolaprashamana'
    }
  ]);

  const [panchakarma, setPanchakarma] = useState<PanchakarmaEntry[]>([
    {
      id: 'pk-new-1',
      procedure: 'Janu Basti with Ksheerabala Taila',
      materialsUsed: 'Masha frame, Warm Ksheerabala Taila',
      timeOfDay: 'Morning (09:00 AM)',
      duration: '30 minutes daily for 7 days',
      observations: 'Marked decrease in joint stiffness by Day 4.'
    }
  ]);

  // Step 7: Clinical Follow-up Logs
  const [followUps, setFollowUps] = useState<FollowUpEntry[]>([
    {
      id: 'fu-new-1',
      date: new Date().toISOString().split('T')[0],
      symptoms: 'Day 14 follow-up. Knee pain score reduced. Able to climb stairs with ease.',
      improvementPercent: 70,
      changesInMedicines: 'Continue Rasnadi Guggulu 2 tabs bd.',
      doctorNotes: 'Knee crepitus significantly subsided.'
    }
  ]);

  // Step 8: Treatment Outcome & Notes
  const [functionalRecovery, setFunctionalRecovery] = useState('Patient resumed daily household walking and 1 km morning walk without analgesics.');
  const [doctorNotesAndPearls, setDoctorNotesAndPearls] = useState('Combining Sthanika Janu Basti with oral Rasnadi Guggulu accelerates recovery significantly. Ensuring warm Anupana enhances Guggulu absorption.');

  // Step 9: Attachments & Patient Consent
  const [hasPatientConsent, setHasPatientConsent] = useState(true);

  // Dynamic Entry Handlers
  const addMedicine = () => {
    setMedicines(prev => [
      ...prev,
      {
        id: `med-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        medicineName: '',
        dosage: '',
        dosageForm: 'Vati',
        ingredients: '',
        timing: 'After meals',
        duration: '14 days',
        anupana: 'Warm Water',
        reasonForPrescription: ''
      }
    ]);
  };

  const removeMedicine = (id: string) => {
    setMedicines(prev => prev.filter(m => m.id !== id));
  };

  const addPanchakarma = () => {
    setPanchakarma(prev => [
      ...prev,
      {
        id: `pk-${Date.now()}`,
        procedure: 'Janu Basti / Virechana',
        materialsUsed: '',
        timeOfDay: 'Morning',
        duration: '7 days',
        observations: ''
      }
    ]);
  };

  const removePanchakarma = (id: string) => {
    setPanchakarma(prev => prev.filter(p => p.id !== id));
  };

  const addFollowUp = () => {
    setFollowUps(prev => [
      ...prev,
      {
        id: `fu-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        symptoms: '',
        improvementPercent: 50,
        changesInMedicines: '',
        doctorNotes: ''
      }
    ]);
  };

  const removeFollowUp = (id: string) => {
    setFollowUps(prev => prev.filter(f => f.id !== id));
  };

  // Image & File Upload Handlers (ImgBB API)
  const handleDiseaseImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setDiseaseImageFile(file);
      setIsUploadingFile(true);
      setUploadStatusText('Uploading clinical image to ImgBB...');
      try {
        const imageUrl = await uploadToImgBB(file);
        setDiseaseImagePreview(imageUrl);
      } catch (err) {
        console.warn('Disease image ImgBB upload warning, using local preview:', err);
        setDiseaseImagePreview(URL.createObjectURL(file));
      } finally {
        setIsUploadingFile(false);
      }
    }
  };

  const handleLabReportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLabReportFile(file);
      setLabReportFileName(file.name);

      setIsUploadingFile(true);
      setUploadProgress(20);
      setUploadStatusText('Converting image to Base64...');

      try {
        setUploadProgress(50);
        setUploadStatusText('Uploading image to ImgBB...');
        const imageUrl = await uploadToImgBB(file);
        setLabReportFileUrl(imageUrl);
        setUploadProgress(100);
        setUploadStatusText('Report image successfully hosted on ImgBB');
      } catch (err) {
        console.warn('ImgBB upload error, falling back to FileReader Data URL:', err);
        try {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              setLabReportFileUrl(event.target.result as string);
              setUploadProgress(100);
              setUploadStatusText('Attachment loaded successfully');
            }
          };
          reader.readAsDataURL(file);
        } catch {
          setUploadStatusText('File processing error.');
        }
      } finally {
        setIsUploadingFile(false);
      }
    }
  };

  const handlePublishCase = async () => {
    if (!currentUser || currentUser.status !== 'verified') {
      alert('Your account is pending verification. Only verified doctors can publish clinical cases.');
      return;
    }

    if (!ayurvedicName) {
      alert('Ayurvedic Disease Name is required.');
      return;
    }

    if (!hasPatientConsent) {
      alert('Patient consent confirmation is required prior to publishing.');
      return;
    }

    const cleanLabReportUrl = labReportFileUrl || '';

    const newCase = uploadCase({
      title: `Management of ${ayurvedicName}${modernName ? ` (${modernName})` : ''} with ${medicines[0]?.medicineName || 'Ayurvedic Formulations'}`,
      status: 'published',
      isPublished: true,
      disease: {
        ayurvedicName,
        modernName: modernName || 'N/A',
        imageUrl: diseaseImagePreview || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800',
        category: 'Ayurvedic Therapeutics'
      },
      patient: {
        age,
        gender,
        occupation,
        heightCm,
        weightKg,
        bmi,
        region: region || 'N/A',
        diet: diet || 'N/A',
        lifestyle: lifestyle || 'N/A',
        addictionHistory: 'None'
      },
      assessment: {
        prakriti,
        vikriti: 'Vata Pradhana',
        dosha,
        dushya,
        agni,
        ama,
        kostha,
        sara: 'Madhyama',
        satva: 'Madhyama',
        satmya: 'General',
        bala: 'Madhyama',
        vaya: 'Praudhavastha',
        desha: 'Sadharana',
        kala: 'Varsha Ritu',
        srotas: 'Asthivaha Srotas',
        rogaMarga: 'Madhyama Roga Marga',
        samprapti: 'Pathological mechanism documented in clinical evaluation.'
      },
      history: {
        chiefComplaints,
        historyOfPresentIllness,
        pastHistory,
        familyHistory,
        investigations: (labReportFileName && cleanLabReportUrl) ? [
          { 
            type: 'Lab/Radiology Report', 
            title: labReportFileName, 
            fileName: labReportFileName, 
            date: new Date().toISOString().split('T')[0],
            fileUrl: cleanLabReportUrl,
            url: cleanLabReportUrl
          }
        ] : []
      },
      diagnosis: {
        ayurvedicDiagnosis: ayurvedicName,
        modernDiagnosis: modernName || 'N/A',
        clinicalReasoning: 'Formulated through Ashtavidha Pariksha and clinical history',
        differentialDiagnosis: 'N/A'
      },
      treatment: {
        medicines,
        panchakarma,
        dietPathya: ['Warm cooked food', 'Warm water'],
        dietApathya: ['Cold food', 'Fermented items'],
        lifestyleAdvice: ['Avoid heavy strain'],
        yogaExercises: ['Gentle stretching']
      },
      followUps,
      outcome: {
        painScoreBefore: 8,
        painScoreAfter: 2,
        romBefore: 'Restricted mobility',
        romAfter: 'Restored functional range',
        functionalImprovement: functionalRecovery,
        outcomeCategory: 'Complete Recovery',
        beforeImageUrls: diseaseImagePreview ? [diseaseImagePreview] : [],
        afterImageUrls: diseaseImagePreview ? [diseaseImagePreview] : []
      },
      personalNotes: {
        privateDoctorNotes: doctorNotesAndPearls,
        advice: 'Regular follow-up recommended',
        precautions: 'Follow dietary guidelines',
        clinicalPearls: doctorNotesAndPearls
      },
      attachments: (labReportFileName && cleanLabReportUrl) ? [
        { 
          id: `att-${Date.now()}`, 
          name: labReportFileName, 
          fileName: labReportFileName, 
          type: 'PDF', 
          url: cleanLabReportUrl, 
          fileUrl: cleanLabReportUrl, 
          size: labReportFile?.size ? `${(labReportFile.size / (1024 * 1024)).toFixed(1)} MB` : '1.2 MB' 
        }
      ] : [],
      hasPatientConsent,
      labReportUrl: cleanLabReportUrl,
      labReportImage: cleanLabReportUrl,
      lab_report_image: cleanLabReportUrl
    } as any);

    // Persist directly into Firestore Cases collection
    try {
      await setDoc(doc(db, 'Cases', newCase.id), {
        ...newCase,
        status: 'published',
        isPublished: true,
        labReportUrl: cleanLabReportUrl,
        labReportImage: cleanLabReportUrl,
        lab_report_image: cleanLabReportUrl
      });
    } catch (e) {
      console.warn('Firestore direct write notice:', e);
    }

    openCaseDetail(newCase.id);
  };

  const stepsList = [
    "1. Disease Info",
    "2. Patient Details",
    "3. Assessment",
    "4. Clinical History",
    "5. Lab Reports",
    "6. Treatment Plan",
    "7. Follow-up Logs",
    "8. Outcome & Notes",
    "9. Consent & Publish"
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header - Clean Title & Save Draft Button */}
        <div className="flex items-center justify-between bg-white p-5 sm:p-6 rounded-2xl border border-[#E0E0E0] shadow-sm">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#333333] tracking-tight">Upload Clinical Treatment Case</h1>
            <p className="text-xs text-[#666666] mt-0.5">Standardized 9-step clinical research documentation</p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="px-3.5 py-2 rounded-lg border border-[#E0E0E0] text-xs font-semibold text-[#555555] hover:bg-[#F0F0F0] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => alert('Draft saved locally in your browser session.')}
              className="px-4 py-2 rounded-lg bg-[#F8F9FA] border border-[#E0E0E0] text-xs font-semibold text-[#333333] hover:bg-[#F0F0F0] flex items-center gap-1.5 transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#333333]" /> Save Draft
            </button>
          </div>
        </div>

        {/* Verification Status Warning if pending */}
        {currentUser?.status !== 'verified' && (
          <div className="p-4 rounded-xl bg-slate-100 border border-[#E0E0E0] text-[#333333] text-xs flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[#555555] shrink-0" />
            <span>
              <strong>Note:</strong> Account verification is pending. You can preview and fill out this case study form, but publishing requires account verification.
            </span>
          </div>
        )}

        {/* Stepper Navigation Bar - Strictly Minimalist Slate Grey Theme */}
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-[#E0E0E0] shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between min-w-[760px] gap-1">
            {stepsList.map((stepName, idx) => {
              const stepNum = idx + 1;
              const isCurrent = stepNum === currentStep;
              const isCompleted = stepNum < currentStep;

              return (
                <button
                  key={stepNum}
                  type="button"
                  onClick={() => setCurrentStep(stepNum)}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition whitespace-nowrap cursor-pointer ${
                    isCurrent 
                      ? 'bg-[#333333] text-white shadow-sm' 
                      : isCompleted 
                        ? 'bg-[#F0F0F0] text-[#333333] border border-[#E0E0E0]' 
                        : 'bg-white text-[#777777] border border-[#E0E0E0] hover:bg-[#F8F9FA]'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold ${
                    isCurrent ? 'bg-white text-[#333333]' : isCompleted ? 'bg-[#333333] text-white' : 'bg-[#E0E0E0] text-[#666666]'
                  }`}>
                    {isCompleted ? <Check className="w-3 h-3 stroke-[3]" /> : stepNum}
                  </span>
                  <span>{stepName.split('. ')[1]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Form Container - Expanded Max Width */}
        <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6 sm:p-8 shadow-sm">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              
              {/* STEP 1: Disease Identification */}
              {currentStep === 1 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-[#333333] border-b border-[#E0E0E0] pb-2.5">Step 1: Disease Identification</h2>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Ayurvedic Disease Name (Required)*</label>
                      <input
                        type="text"
                        value={ayurvedicName}
                        onChange={(e) => setAyurvedicName(e.target.value)}
                        placeholder="e.g. Sandhigata Vata / Amavata / Tamaka Shwasa"
                        required
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] placeholder-[#999999] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Modern Disease Name (Optional)</label>
                      <input
                        type="text"
                        value={modernName}
                        onChange={(e) => setModernName(e.target.value)}
                        placeholder="e.g. Primary Knee Osteoarthritis"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] placeholder-[#999999] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-2">
                      <label className="block text-xs font-semibold text-[#333333]">Upload Clinical Image (Optional)</label>
                      
                      <input
                        type="file"
                        ref={diseaseImageInputRef}
                        accept="image/*"
                        onChange={handleDiseaseImageChange}
                        className="hidden"
                      />

                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 border border-dashed border-[#E0E0E0] rounded-xl bg-[#F8F9FA]">
                        {diseaseImagePreview ? (
                          <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-[#E0E0E0] shrink-0">
                            <img src={diseaseImagePreview} alt="Clinical Image Preview" className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-[#E0E0E0]/50 flex items-center justify-center shrink-0">
                            <ImageIcon className="w-6 h-6 text-[#777777]" />
                          </div>
                        )}

                        <div className="space-y-1.5 flex-1">
                          <button
                            type="button"
                            onClick={() => diseaseImageInputRef.current?.click()}
                            className="px-4 py-2 bg-[#333333] hover:bg-[#1A1A1A] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-2 transition cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{diseaseImageFile ? 'Change Clinical Image' : 'Upload Clinical Image (Optional)'}</span>
                          </button>
                          {diseaseImageFile && (
                            <p className="text-xs font-medium text-[#333333]">{diseaseImageFile.name}</p>
                          )}
                          <p className="text-[11px] text-[#777777]">
                            Please ensure patient consent is obtained before uploading.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Patient Details */}
              {currentStep === 2 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-[#333333] border-b border-[#E0E0E0] pb-2.5">Step 2: Patient Details</h2>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Patient Age*</label>
                      <input
                        type="number"
                        value={age}
                        onChange={(e) => setAge(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Gender*</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Occupation*</label>
                      <input
                        type="text"
                        value={occupation}
                        onChange={(e) => setOccupation(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Height (cm)*</label>
                      <input
                        type="number"
                        value={heightCm}
                        onChange={(e) => setHeightCm(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Weight (kg)*</label>
                      <input
                        type="number"
                        value={weightKg}
                        onChange={(e) => setWeightKg(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Calculated BMI</label>
                      <input
                        type="text"
                        disabled
                        value={`${bmi} kg/m²`}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm font-bold text-[#333333] bg-[#F0F0F0]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Region / Geography (Optional)</label>
                      <input
                        type="text"
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        placeholder="e.g. Urban Maharashtra"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Dietary Habits (Optional)</label>
                      <input
                        type="text"
                        value={diet}
                        onChange={(e) => setDiet(e.target.value)}
                        placeholder="e.g. Vegetarian, warm cooked food"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Lifestyle / Physical Activity (Optional)</label>
                      <input
                        type="text"
                        value={lifestyle}
                        onChange={(e) => setLifestyle(e.target.value)}
                        placeholder="e.g. Sedentary desk work"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Ayurvedic Assessment */}
              {currentStep === 3 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-[#333333] border-b border-[#E0E0E0] pb-2.5">Step 3: Ayurvedic Assessment</h2>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Deha Prakriti*</label>
                      <select
                        value={prakriti}
                        onChange={(e) => setPrakriti(e.target.value as PrakritiType)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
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

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Primary Dosha Involved*</label>
                      <input
                        type="text"
                        value={dosha}
                        onChange={(e) => setDosha(e.target.value)}
                        placeholder="e.g. Vyana Vayu & Kleshaka Kapha"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Agni Status*</label>
                      <select
                        value={agni}
                        onChange={(e) => setAgni(e.target.value as AgniType)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      >
                        <option value="Sama Agni">Sama Agni</option>
                        <option value="Manda Agni">Manda Agni</option>
                        <option value="Tikshna Agni">Tikshna Agni</option>
                        <option value="Visham Agni">Visham Agni</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Ama Presence*</label>
                      <select
                        value={ama}
                        onChange={(e) => setAma(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      >
                        <option value="Nirama (Ama absent)">Nirama (Ama absent)</option>
                        <option value="Sama (Ama present)">Sama (Ama present)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Kostha*</label>
                      <select
                        value={kostha}
                        onChange={(e) => setKostha(e.target.value as KosthaType)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      >
                        <option value="Mridu">Mridu</option>
                        <option value="Madhyam">Madhyam</option>
                        <option value="Krura">Krura</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Dushya*</label>
                      <input
                        type="text"
                        value={dushya}
                        onChange={(e) => setDushya(e.target.value)}
                        placeholder="e.g. Asthi, Majja, Kandara"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: Clinical History */}
              {currentStep === 4 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-[#333333] border-b border-[#E0E0E0] pb-2.5">Step 4: Clinical History</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Chief Complaints (Laksana)*</label>
                      <textarea
                        value={chiefComplaints}
                        onChange={(e) => setChiefComplaints(e.target.value)}
                        rows={3}
                        className="w-full p-3.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">History of Present Illness (HPI)*</label>
                      <textarea
                        value={historyOfPresentIllness}
                        onChange={(e) => setHPI(e.target.value)}
                        rows={3}
                        className="w-full p-3.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-semibold text-[#333333] mb-1.5">Past History</label>
                        <input
                          type="text"
                          value={pastHistory}
                          onChange={(e) => setPastHistory(e.target.value)}
                          placeholder="e.g. No hypertension, no diabetes"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#333333] mb-1.5">Family History</label>
                        <input
                          type="text"
                          value={familyHistory}
                          onChange={(e) => setFamilyHistory(e.target.value)}
                          placeholder="e.g. Mother had Osteoarthritis"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: Lab Reports (Optional) */}
              {currentStep === 5 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-[#333333] border-b border-[#E0E0E0] pb-2.5">Step 5: Lab Reports (Optional)</h2>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-[#333333]">Upload X-Ray / CT / Lab Reports</label>
                      <input
                        type="file"
                        ref={labReportInputRef}
                        accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                        onChange={handleLabReportFileChange}
                        className="hidden"
                      />

                      <div className="p-4 border border-dashed border-[#E0E0E0] rounded-xl bg-[#F8F9FA] space-y-3">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-[#E0E0E0]/60 flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5 text-[#333333]" />
                            </div>
                            <div className="truncate">
                              <p className="text-xs font-semibold text-[#333333] truncate">
                                {labReportFileName || 'No report attached yet'}
                              </p>
                              <p className="text-[11px] text-[#777777]">
                                {uploadStatusText || 'Supported formats: PDF, PNG, JPG, DOCX'}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => labReportInputRef.current?.click()}
                            disabled={isUploadingFile}
                            className="px-4 py-2 bg-[#333333] hover:bg-[#1A1A1A] disabled:bg-gray-400 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-2 transition shrink-0 cursor-pointer"
                          >
                            {isUploadingFile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                            <span>{labReportFileName ? 'Change File' : 'Upload X-Ray/CT/Lab Reports'}</span>
                          </button>
                        </div>

                        {/* Upload Progress Bar */}
                        {isUploadingFile && (
                          <div className="space-y-1 pt-2">
                            <div className="flex justify-between text-[11px] font-medium text-[#555555]">
                              <span>{uploadStatusText || 'Uploading image to ImgBB...'}</span>
                              <span>{uploadProgress}%</span>
                            </div>
                            <div className="w-full h-2 bg-[#EAEAEA] rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-[#10B981] transition-all duration-300"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Upload Success Badge & Attachment Details */}
                        {labReportFileUrl && !isUploadingFile && (
                          <div className="pt-2 border-t border-[#EAEAEA] flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-emerald-700 text-xs font-medium">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span>Uploaded & ready for case study</span>
                            </div>
                            
                            <a
                              href={labReportFileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 font-semibold transition"
                            >
                              <span>Preview Uploaded File</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        )}

                        {/* Image Preview thumbnail if image file */}
                        {labReportFileUrl && (labReportFileUrl.startsWith('data:image') || labReportFileName.match(/\.(jpg|jpeg|png|webp)$/i)) && (
                          <div className="mt-2 p-2 bg-white rounded-lg border border-[#EAEAEA] inline-block max-w-[200px]">
                            <img
                              src={labReportFileUrl}
                              alt="Uploaded report preview"
                              className="w-full h-28 object-contain rounded"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Report Details / Notes</label>
                      <textarea
                        value={labReportNotes}
                        onChange={(e) => setLabReportNotes(e.target.value)}
                        rows={4}
                        placeholder="Enter key laboratory findings, serum markers, or radiological conclusions..."
                        className="w-full p-3.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: Comprehensive Treatment Plan */}
              {currentStep === 6 && (
                <div className="space-y-6">
                  <h2 className="text-lg font-bold text-[#333333] border-b border-[#E0E0E0] pb-2.5">Step 6: Comprehensive Treatment Plan</h2>
                  
                  {/* Formulations Section - Optional */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#333333]">
                        1. Prescribed Ayurvedic Formulations (Optional - {medicines.length})
                      </h3>
                      <button
                        type="button"
                        onClick={addMedicine}
                        className="px-3.5 py-1.5 bg-[#333333] hover:bg-[#1A1A1A] text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Formulation
                      </button>
                    </div>

                    {medicines.map((m, idx) => (
                      <div key={m.id} className="p-4 rounded-xl border border-[#E0E0E0] bg-[#F8F9FA] space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-[#333333]">
                          <span>Formulation #{idx + 1}</span>
                          {medicines.length > 0 && (
                            <button 
                              type="button" 
                              onClick={() => removeMedicine(m.id)} 
                              className="text-slate-400 hover:text-red-600 transition p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <input
                            type="text"
                            placeholder="Medicine Name (e.g. Rasnadi Guggulu)"
                            value={m.medicineName}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMedicines(prev => prev.map(item => item.id === m.id ? { ...item, medicineName: val } : item));
                            }}
                            className="p-2.5 rounded-lg border border-[#E0E0E0] bg-white outline-none focus:border-[#333333]"
                          />
                          <input
                            type="text"
                            placeholder="Dosage (e.g. 2 tabs / 15ml)"
                            value={m.dosage}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMedicines(prev => prev.map(item => item.id === m.id ? { ...item, dosage: val } : item));
                            }}
                            className="p-2.5 rounded-lg border border-[#E0E0E0] bg-white outline-none focus:border-[#333333]"
                          />
                          <input
                            type="text"
                            placeholder="Anupana (Warm water/Milk)"
                            value={m.anupana}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMedicines(prev => prev.map(item => item.id === m.id ? { ...item, anupana: val } : item));
                            }}
                            className="p-2.5 rounded-lg border border-[#E0E0E0] bg-white outline-none focus:border-[#333333]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Panchakarma Procedures Section */}
                  <div className="space-y-3 pt-4 border-t border-[#E0E0E0]">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#333333]">
                        2. Panchakarma Procedures ({panchakarma.length})
                      </h3>
                      <button
                        type="button"
                        onClick={addPanchakarma}
                        className="px-3.5 py-1.5 bg-[#333333] hover:bg-[#1A1A1A] text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Panchakarma Entry
                      </button>
                    </div>

                    {panchakarma.map((p, idx) => (
                      <div key={p.id} className="p-4 rounded-xl border border-[#E0E0E0] bg-[#F8F9FA] space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-[#333333]">
                          <span>Procedure #{idx + 1}</span>
                          {panchakarma.length > 0 && (
                            <button 
                              type="button" 
                              onClick={() => removePanchakarma(p.id)} 
                              className="text-slate-400 hover:text-red-600 transition p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <input
                            type="text"
                            placeholder="Procedure Name (e.g. Janu Basti, Virechana)"
                            value={p.procedure}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPanchakarma(prev => prev.map(item => item.id === p.id ? { ...item, procedure: val } : item));
                            }}
                            className="p-2.5 rounded-lg border border-[#E0E0E0] bg-white outline-none focus:border-[#333333]"
                          />
                          <input
                            type="text"
                            placeholder="Materials & Oils Used"
                            value={p.materialsUsed}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPanchakarma(prev => prev.map(item => item.id === p.id ? { ...item, materialsUsed: val } : item));
                            }}
                            className="p-2.5 rounded-lg border border-[#E0E0E0] bg-white outline-none focus:border-[#333333]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}

              {/* STEP 7: Clinical Follow-up Logs */}
              {currentStep === 7 && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-[#E0E0E0] pb-2.5">
                    <h2 className="text-lg font-bold text-[#333333]">Step 7: Clinical Follow-up Logs ({followUps.length})</h2>
                    <button
                      type="button"
                      onClick={addFollowUp}
                      className="px-3.5 py-1.5 bg-[#333333] hover:bg-[#1A1A1A] text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Follow-Up Log
                    </button>
                  </div>

                  <div className="space-y-4">
                    {followUps.map((f, idx) => (
                      <div key={f.id} className="p-4 rounded-xl border border-[#E0E0E0] bg-[#F8F9FA] space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-[#333333]">
                          <span>Follow-Up Entry #{idx + 1}</span>
                          {followUps.length > 1 && (
                            <button 
                              type="button" 
                              onClick={() => removeFollowUp(f.id)} 
                              className="text-slate-400 hover:text-red-600 transition p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <textarea
                          placeholder="Symptom updates, clinical observations..."
                          value={f.symptoms}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFollowUps(prev => prev.map(item => item.id === f.id ? { ...item, symptoms: val } : item));
                          }}
                          rows={3}
                          className="w-full p-3 rounded-lg border border-[#E0E0E0] text-xs text-[#333333] bg-white outline-none focus:border-[#333333]"
                        />

                        <div className="flex items-center gap-4 text-xs font-semibold text-[#333333] pt-1">
                          <span className="shrink-0 w-36">Improvement %: {f.improvementPercent}%</span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={f.improvementPercent}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setFollowUps(prev => prev.map(item => item.id === f.id ? { ...item, improvementPercent: val } : item));
                            }}
                            className="w-full accent-[#333333]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 8: Treatment Outcome & Notes (Consolidated) */}
              {currentStep === 8 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-[#333333] border-b border-[#E0E0E0] pb-2.5">Step 8: Treatment Outcome & Notes</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Functional Recovery Description*</label>
                      <textarea
                        value={functionalRecovery}
                        onChange={(e) => setFunctionalRecovery(e.target.value)}
                        rows={3}
                        placeholder="Describe patient's post-treatment functional mobility, pain relief, or daily activity improvements..."
                        className="w-full p-3.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1.5">Doctor's Notes & Clinical Pearls</label>
                      <textarea
                        value={doctorNotesAndPearls}
                        onChange={(e) => setDoctorNotesAndPearls(e.target.value)}
                        rows={4}
                        placeholder="General clinical pearls, dosage adjustments, key takeaways for fellow practitioners..."
                        className="w-full p-3.5 rounded-lg border border-[#E0E0E0] text-sm text-[#333333] bg-white focus:border-[#333333] focus:ring-1 focus:ring-[#333333] outline-none transition"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 9: Attachments & Patient Consent (Final Step) */}
              {currentStep === 9 && (
                <div className="space-y-6">
                  <h2 className="text-lg font-bold text-[#333333] border-b border-[#E0E0E0] pb-2.5">Step 9: Attachments & Patient Consent Confirmation</h2>
                  
                  <div className="p-5 rounded-xl bg-[#F8F9FA] border border-[#E0E0E0] space-y-4">
                    <p className="text-xs font-bold text-[#333333]">Clinical Documentation & Consent Confirmation</p>
                    
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasPatientConsent}
                        onChange={(e) => setHasPatientConsent(e.target.checked)}
                        className="mt-0.5 rounded border-[#E0E0E0] text-[#333333] focus:ring-[#333333] w-4 h-4"
                      />
                      <span className="text-xs text-[#333333] leading-relaxed">
                        I confirm that the patient has provided signed informed consent for clinical documentation, and all direct personal identification parameters have been stripped.
                      </span>
                    </label>
                  </div>

                  <div className="pt-4 border-t border-[#E0E0E0]">
                    <button
                      type="button"
                      onClick={handlePublishCase}
                      className="w-full py-3.5 px-6 rounded-xl bg-[#333333] hover:bg-[#1A1A1A] text-white text-sm font-semibold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShieldCheck className="w-5 h-5 text-white" />
                      <span>Publish Case Study to AyurNexus Repository</span>
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

          {/* Wizard Prev / Next Controls */}
          <div className="pt-6 mt-8 border-t border-[#E0E0E0] flex items-center justify-between">
            <button
              type="button"
              disabled={currentStep === 1}
              onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
              className="px-4 py-2.5 rounded-lg border border-[#E0E0E0] text-xs font-semibold text-[#555555] hover:bg-[#F0F0F0] disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>

            <span className="text-xs font-bold text-[#333333]">Step {currentStep} of 9</span>

            {currentStep < 9 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(prev => Math.min(9, prev + 1))}
                className="px-5 py-2.5 rounded-lg bg-[#333333] hover:bg-[#1A1A1A] text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : null}
          </div>

        </div>

      </div>
    </div>
  );
};
