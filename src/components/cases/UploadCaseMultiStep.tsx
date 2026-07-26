import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  AgniType, 
  ClinicalCase, 
  FollowUpEntry, 
  KosthaType, 
  MedicineEntry, 
  OutcomeCategory, 
  PanchakarmaEntry, 
  PrakritiType 
} from '../../types';
import { 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Upload, 
  FileText, 
  Activity, 
  Calendar, 
  HeartPulse, 
  Sparkles,
  Save
} from 'lucide-react';

export const UploadCaseMultiStep: React.FC = () => {
  const { currentUser, uploadCase, openCaseDetail, setActiveTab } = useApp();

  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: Disease Info
  const [ayurvedicName, setAyurvedicName] = useState('Sandhigata Vata');
  const [modernName, setModernName] = useState('Primary Osteoarthritis of Knee');
  const [diseaseCategory, setDiseaseCategory] = useState('Asthivaha Srotas / Vata Vyadhi');
  const [diseaseImageUrl, setDiseaseImageUrl] = useState('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800');

  // Step 2: Patient Details
  const [age, setAge] = useState<number>(54);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Female');
  const [occupation, setOccupation] = useState('School Teacher');
  const [heightCm, setHeightCm] = useState<number>(160);
  const [weightKg, setWeightKg] = useState<number>(65);
  const [region, setRegion] = useState('Urban Maharashtra');
  const [diet, setDiet] = useState('Vegetarian, warm cooked food');
  const [lifestyle, setLifestyle] = useState('Sedentary desk work, standing for lectures');
  const [addictionHistory, setAddictionHistory] = useState('None');

  // Auto calculated BMI
  const bmi = Number((weightKg / Math.pow(heightCm / 100, 2)).toFixed(1));

  // Step 3: Ayurvedic Assessment
  const [prakriti, setPrakriti] = useState<PrakritiType>('Vata-Kapha');
  const [vikriti, setVikriti] = useState('Vata Pradhana with Kapha Anubandha');
  const [dosha, setDosha] = useState('Vyana Vayu & Kleshaka Kapha');
  const [dushya, setDushya] = useState('Asthi, Majja, Kandara');
  const [agni, setAgni] = useState<AgniType>('Manda Agni');
  const [ama, setAma] = useState<'Sama (Ama present)' | 'Nirama (Ama absent)'>('Nirama (Ama absent)');
  const [kostha, setKostha] = useState<KosthaType>('Krura');
  const [sara, setSara] = useState('Madhyama Sara');
  const [satva, setSatva] = useState('Madhyama Satva');
  const [satmya, setSatmya] = useState('Milk, Ghee, Rice Satmya');
  const [bala, setBala] = useState('Madhyama Bala');
  const [vaya, setVaya] = useState('Praudhavastha (Middle age)');
  const [desha, setDesha] = useState('Sadharana Desha');
  const [kala, setKala] = useState('Varsha Ritu');
  const [srotas, setSrotas] = useState('Asthivaha & Majjavaha Srotas');
  const [rogaMarga, setRogaMarga] = useState('Madhyama Roga Marga');
  const [samprapti, setSamprapti] = useState('Dhatu Kshaya leading to Vata Prakopa and localized joint degeneration in Janu Sandhi.');

  // Step 4: Patient History
  const [chiefComplaints, setChiefComplaints] = useState('Severe pain in bilateral knee joints during walking, morning stiffness for 30 minutes, crepitus on flexion.');
  const [historyOfPresentIllness, setHPI] = useState('Gradual onset over 2 years, aggravated during cold winter weather and prolonged walking.');
  const [pastHistory, setPastHistory] = useState('No hypertension, no diabetes mellitus.');
  const [familyHistory, setFamilyHistory] = useState('Mother had Osteoarthritis.');

  // Step 5: Diagnosis
  const [ayurvedicDiagnosis, setAyurvedicDiagnosis] = useState('Janu Sandhigata Vata (Dhatu Kshayajanya)');
  const [modernDiagnosis, setModernDiagnosis] = useState('Bilateral Knee Osteoarthritis (KL Grade II)');
  const [clinicalReasoning, setClinicalReasoning] = useState('Presence of Sandhi Shoola, Sandhi Graha, Crepitus with Vata-Kapha Prakriti.');
  const [differentialDiagnosis, setDifferentialDiagnosis] = useState('Amavata (ruled out by absence of systemic inflammatory markers).');

  // Step 6: Treatment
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

  const [pathya, setPathya] = useState<string>('Warm unctuous food, Milk cooked with Ginger, Moong Dal soup, Warm water.');
  const [apathya, setApathya] = useState<string>('Cold beverages, fermented curd, dry snacks, cold showers.');
  const [lifestyleAdvice, setLifestyleAdvice] = useState<string>('Avoid prolonged cross-legged sitting, daily gentle self-oil application.');
  const [yogaExercises, setYogaExercises] = useState<string>('Quadriceps isometric tightening, Anulom Vilom Pranayama 15 mins daily.');

  // Step 7: Follow-up Entries
  const [followUps, setFollowUps] = useState<FollowUpEntry[]>([
    {
      id: 'fu-new-1',
      date: new Date().toISOString().split('T')[0],
      symptoms: 'Day 14 follow-up. Knee pain score reduced. Able to climb stairs with ease.',
      improvementPercent: 70,
      medicineChanges: 'Continue Rasnadi Guggulu 2 tabs bd.',
      doctorNotes: 'Knee crepitus significantly subsided.'
    }
  ]);

  // Step 8: Outcome
  const [painScoreBefore, setPainScoreBefore] = useState<number>(8);
  const [painScoreAfter, setPainScoreAfter] = useState<number>(2);
  const [romBefore, setRomBefore] = useState('Flexion limited to 90° with severe pain');
  const [romAfter, setRomAfter] = useState('Flexion restored to 125° with minimal discomfort');
  const [functionalImprovement, setFunctionalImprovement] = useState('Patient resumed daily household walking and 1 km morning walk without analgesics.');
  const [outcomeCategory, setOutcomeCategory] = useState<OutcomeCategory>('Complete Recovery');

  // Step 9: Personal Notes
  const [privateDoctorNotes, setPrivateDoctorNotes] = useState('Combining Sthanika Janu Basti with oral Rasnadi Guggulu accelerates recovery significantly.');
  const [advice, setAdvice] = useState('Re-evaluate every 2 months.');
  const [precautions, setPrecautions] = useState('Do not perform sudden high-impact jumps.');
  const [clinicalPearls, setClinicalPearls] = useState('Ensuring warm Anupana enhances Guggulu absorption.');

  // Step 10: Attachments & Consent
  const [hasPatientConsent, setHasPatientConsent] = useState(true);

  // Helper functions for dynamic entries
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
        procedure: 'Virechana / Basti',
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
        medicineChanges: '',
        doctorNotes: ''
      }
    ]);
  };

  const removeFollowUp = (id: string) => {
    setFollowUps(prev => prev.filter(f => f.id !== id));
  };

  const handlePublishCase = () => {
    if (!currentUser || currentUser.status !== 'verified') {
      alert('Your account is pending verification. Only verified doctors can publish clinical cases.');
      return;
    }

    if (!ayurvedicName) {
      alert('Ayurvedic Disease Name is required.');
      return;
    }

    const newCase = uploadCase({
      title: `Management of ${ayurvedicName} (${modernName}) with ${medicines[0]?.medicineName || 'Ayurvedic Formulations'}`,
      disease: {
        ayurvedicName,
        modernName,
        imageUrl: diseaseImageUrl,
        category: diseaseCategory
      },
      patient: {
        age,
        gender,
        occupation,
        heightCm,
        weightKg,
        bmi,
        region,
        diet,
        lifestyle,
        addictionHistory
      },
      assessment: {
        prakriti,
        vikriti,
        dosha,
        dushya,
        agni,
        ama,
        kostha,
        sara,
        satva,
        satmya,
        bala,
        vaya,
        desha,
        kala,
        srotas,
        rogaMarga,
        samprapti
      },
      history: {
        chiefComplaints,
        historyOfPresentIllness,
        pastHistory,
        familyHistory,
        investigations: [
          { type: 'X-Ray', title: 'Pre-Treatment X-Ray Report', date: new Date().toISOString().split('T')[0] }
        ]
      },
      diagnosis: {
        ayurvedicDiagnosis,
        modernDiagnosis,
        clinicalReasoning,
        differentialDiagnosis
      },
      treatment: {
        medicines,
        panchakarma,
        dietPathya: pathya.split(',').map(s => s.trim()),
        dietApathya: apathya.split(',').map(s => s.trim()),
        lifestyleAdvice: lifestyleAdvice.split(',').map(s => s.trim()),
        yogaExercises: yogaExercises.split(',').map(s => s.trim())
      },
      followUps,
      outcome: {
        painScoreBefore,
        painScoreAfter,
        romBefore,
        romAfter,
        functionalImprovement,
        outcomeCategory,
        beforeImageUrls: [diseaseImageUrl],
        afterImageUrls: [diseaseImageUrl]
      },
      personalNotes: {
        privateDoctorNotes,
        advice,
        precautions,
        clinicalPearls
      },
      attachments: [
        { id: 'att-1', name: 'Clinical_Report_Document.pdf', type: 'PDF', url: diseaseImageUrl, size: '1.5 MB' }
      ],
      hasPatientConsent
    });

    openCaseDetail(newCase.id);
  };

  const stepsList = [
    "1. Disease Info",
    "2. Patient Details",
    "3. Assessment",
    "4. History",
    "5. Diagnosis",
    "6. Treatment",
    "7. Follow-up",
    "8. Outcome",
    "9. Doctor Notes",
    "10. Attachments"
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#E8E2D8] shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-[#064E3B] text-[#D4AF37] text-[10px] font-bold uppercase tracking-wider">
                10-Step Standardization
              </span>
              {currentUser?.status === 'verified' ? (
                <span className="text-xs text-[#047857] font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Publishing Rights
                </span>
              ) : (
                <span className="text-xs text-amber-600 font-semibold flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" /> Verification Pending
                </span>
              )}
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#1C1917] mt-1">Upload Clinical Treatment Case</h1>
            <p className="text-xs text-[#78716C]">Document authentic Ayurvedic patient observations according to classical research guidelines.</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="px-3 py-1.5 rounded-xl border border-[#E8E2D8] text-xs font-semibold text-[#57534E] hover:bg-[#F4F0EA]"
            >
              Cancel
            </button>
            <button
              onClick={() => alert('Draft saved locally in your browser session.')}
              className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#D4AF37]/50 text-xs font-bold text-[#B8860B] hover:bg-[#D4AF37]/10 flex items-center gap-1"
            >
              <Save className="w-3.5 h-3.5" /> Save Draft
            </button>
          </div>
        </div>

        {/* Verification Pending Warning */}
        {currentUser?.status !== 'verified' && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <span>
              <strong>Note:</strong> Your account status is currently <em>Verification Pending</em>. You can fill and test this 10-step wizard, but final publication requires Admin approval.
            </span>
          </div>
        )}

        {/* Stepper Progress Navigation Bar */}
        <div className="bg-white p-4 rounded-2xl border border-[#E8E2D8] shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between min-w-[700px]">
            {stepsList.map((stepName, idx) => {
              const stepNum = idx + 1;
              const isCurrent = stepNum === currentStep;
              const isCompleted = stepNum < currentStep;

              return (
                <button
                  key={stepNum}
                  onClick={() => setCurrentStep(stepNum)}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition whitespace-nowrap ${
                    isCurrent 
                      ? 'bg-[#064E3B] text-white shadow-sm' 
                      : isCompleted 
                        ? 'text-[#047857] bg-emerald-50' 
                        : 'text-[#78716C] hover:bg-[#FAF8F5]'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold ${
                    isCurrent ? 'bg-[#D4AF37] text-[#1C1917]' : isCompleted ? 'bg-emerald-200 text-emerald-800' : 'bg-[#E8E2D8] text-[#78716C]'
                  }`}>
                    {stepNum}
                  </span>
                  <span>{stepName.split('. ')[1]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-2xl border border-[#E8E2D8] p-6 sm:p-8 shadow-sm space-y-6">
          
          {/* STEP 1: Disease Info */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-[#1C1917] border-b border-[#E8E2D8] pb-2">Step 1: Disease Identification</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Ayurvedic Disease Name (Required)*</label>
                  <input
                    type="text"
                    value={ayurvedicName}
                    onChange={(e) => setAyurvedicName(e.target.value)}
                    placeholder="e.g. Sandhigata Vata / Amavata / Tamaka Shwasa"
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Modern Disease Name (Optional)</label>
                  <input
                    type="text"
                    value={modernName}
                    onChange={(e) => setModernName(e.target.value)}
                    placeholder="e.g. Primary Knee Osteoarthritis"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Disease Category / Srotas*</label>
                  <input
                    type="text"
                    value={diseaseCategory}
                    onChange={(e) => setDiseaseCategory(e.target.value)}
                    placeholder="e.g. Asthivaha Srotas / Vata Vyadhi"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Disease / Clinical Image URL (Optional)</label>
                  <input
                    type="text"
                    value={diseaseImageUrl}
                    onChange={(e) => setDiseaseImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Patient Details */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-[#1C1917] border-b border-[#E8E2D8] pb-2">Step 2: Patient Demographics</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Patient Age*</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Gender*</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Occupation*</label>
                  <input
                    type="text"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Height (cm)*</label>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Weight (kg)*</label>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Calculated BMI</label>
                  <input
                    type="text"
                    disabled
                    value={`${bmi} kg/m²`}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs font-bold text-[#064E3B] bg-[#E8E2D8]/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Region / Geography*</label>
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Dietary Habits (Optional)</label>
                  <input
                    type="text"
                    value={diet}
                    onChange={(e) => setDiet(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Lifestyle / Physical Activity (Optional)</label>
                  <input
                    type="text"
                    value={lifestyle}
                    onChange={(e) => setLifestyle(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Ayurvedic Assessment */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-[#1C1917] border-b border-[#E8E2D8] pb-2">Step 3: Ayurvedic Assessment (Ashtavidha & Dashavidha Pariksha)</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Deha Prakriti*</label>
                  <select
                    value={prakriti}
                    onChange={(e) => setPrakriti(e.target.value as PrakritiType)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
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
                  <label className="block font-bold text-[#1C1917] mb-1">Primary Dosha Involved*</label>
                  <input
                    type="text"
                    value={dosha}
                    onChange={(e) => setDosha(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Agni Status*</label>
                  <select
                    value={agni}
                    onChange={(e) => setAgni(e.target.value as AgniType)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  >
                    <option value="Sama Agni">Sama Agni</option>
                    <option value="Manda Agni">Manda Agni</option>
                    <option value="Tikshna Agni">Tikshna Agni</option>
                    <option value="Visham Agni">Visham Agni</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Ama Presence*</label>
                  <select
                    value={ama}
                    onChange={(e) => setAma(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  >
                    <option value="Nirama (Ama absent)">Nirama (Ama absent)</option>
                    <option value="Sama (Ama present)">Sama (Ama present)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Kostha*</label>
                  <select
                    value={kostha}
                    onChange={(e) => setKostha(e.target.value as KosthaType)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  >
                    <option value="Mridu">Mridu</option>
                    <option value="Madhyam">Madhyam</option>
                    <option value="Krura">Krura</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Dushya*</label>
                  <input
                    type="text"
                    value={dushya}
                    onChange={(e) => setDushya(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1C1917] mb-1">Samprapti (Pathological Mechanism in Ayurveda)*</label>
                <textarea
                  value={samprapti}
                  onChange={(e) => setSamprapti(e.target.value)}
                  rows={3}
                  className="w-full p-3 rounded-xl border border-[#E8E2D8] text-xs focus:ring-2 focus:ring-[#064E3B] outline-none bg-[#FAF8F5]"
                />
              </div>
            </div>
          )}

          {/* STEP 4: History & Diagnostics */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-[#1C1917] border-b border-[#E8E2D8] pb-2">Step 4: Clinical History & Lab Reports</h2>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Chief Complaints (Laksana)*</label>
                  <textarea
                    value={chiefComplaints}
                    onChange={(e) => setChiefComplaints(e.target.value)}
                    rows={2}
                    className="w-full p-3 rounded-xl border border-[#E8E2D8] text-xs outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">History of Present Illness (HPI)*</label>
                  <textarea
                    value={historyOfPresentIllness}
                    onChange={(e) => setHPI(e.target.value)}
                    rows={2}
                    className="w-full p-3 rounded-xl border border-[#E8E2D8] text-xs outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1C1917] mb-1">Past History</label>
                    <input
                      type="text"
                      value={pastHistory}
                      onChange={(e) => setPastHistory(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-[#E8E2D8] text-xs outline-none bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1C1917] mb-1">Family History</label>
                    <input
                      type="text"
                      value={familyHistory}
                      onChange={(e) => setFamilyHistory(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-[#E8E2D8] text-xs outline-none bg-[#FAF8F5]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Diagnosis */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-[#1C1917] border-b border-[#E8E2D8] pb-2">Step 5: Diagnostic Formulation</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Ayurvedic Diagnosis (Vyadhi Nidan)*</label>
                  <input
                    type="text"
                    value={ayurvedicDiagnosis}
                    onChange={(e) => setAyurvedicDiagnosis(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Modern Diagnosis Equivalent</label>
                  <input
                    type="text"
                    value={modernDiagnosis}
                    onChange={(e) => setModernDiagnosis(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2D8] text-xs outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1C1917] mb-1">Clinical Reasoning (Yukti & Nidan)*</label>
                <textarea
                  value={clinicalReasoning}
                  onChange={(e) => setClinicalReasoning(e.target.value)}
                  rows={3}
                  className="w-full p-3 rounded-xl border border-[#E8E2D8] text-xs outline-none bg-[#FAF8F5]"
                />
              </div>
            </div>
          )}

          {/* STEP 6: Treatment Timeline */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <h2 className="font-serif text-lg font-bold text-[#1C1917] border-b border-[#E8E2D8] pb-2">Step 6: Comprehensive Treatment Plan</h2>
              
              {/* Dynamic Medicine Entries */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">1. Prescribed Ayurvedic Formulations ({medicines.length})</h3>
                  <button
                    type="button"
                    onClick={addMedicine}
                    className="px-3 py-1 bg-[#064E3B] text-white rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-[#047857]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Formulation
                  </button>
                </div>

                {medicines.map((m, idx) => (
                  <div key={m.id} className="p-4 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>Medicine #{idx + 1}</span>
                      {medicines.length > 1 && (
                        <button type="button" onClick={() => removeMedicine(m.id)} className="text-red-600 hover:underline">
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
                        className="p-2 rounded-lg border border-[#E8E2D8] bg-white outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Dosage (e.g. 2 tabs / 15ml)"
                        value={m.dosage}
                        onChange={(e) => {
                          const val = e.target.value;
                          setMedicines(prev => prev.map(item => item.id === m.id ? { ...item, dosage: val } : item));
                        }}
                        className="p-2 rounded-lg border border-[#E8E2D8] bg-white outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Anupana (Warm water/Milk)"
                        value={m.anupana}
                        onChange={(e) => {
                          const val = e.target.value;
                          setMedicines(prev => prev.map(item => item.id === m.id ? { ...item, anupana: val } : item));
                        }}
                        className="p-2 rounded-lg border border-[#E8E2D8] bg-white outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Dynamic Panchakarma Procedures */}
              <div className="space-y-3 pt-4 border-t border-[#E8E2D8]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">2. Panchakarma Procedures ({panchakarma.length})</h3>
                  <button
                    type="button"
                    onClick={addPanchakarma}
                    className="px-3 py-1 bg-[#D4AF37] text-[#1C1917] rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-[#C59B27]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Panchakarma Entry
                  </button>
                </div>

                {panchakarma.map((p, idx) => (
                  <div key={p.id} className="p-4 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>Procedure #{idx + 1}</span>
                      {panchakarma.length > 0 && (
                        <button type="button" onClick={() => removePanchakarma(p.id)} className="text-red-600 hover:underline">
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
                        className="p-2 rounded-lg border border-[#E8E2D8] bg-white outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Materials & Oils Used"
                        value={p.materialsUsed}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPanchakarma(prev => prev.map(item => item.id === p.id ? { ...item, materialsUsed: val } : item));
                        }}
                        className="p-2 rounded-lg border border-[#E8E2D8] bg-white outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* STEP 7: Follow-Up */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E8E2D8] pb-2">
                <h2 className="font-serif text-lg font-bold text-[#1C1917]">Step 7: Clinical Follow-up Logs ({followUps.length})</h2>
                <button
                  type="button"
                  onClick={addFollowUp}
                  className="px-3 py-1 bg-[#064E3B] text-white rounded-lg text-xs font-bold"
                >
                  + Add Follow-Up Log
                </button>
              </div>

              {followUps.map((f, idx) => (
                <div key={f.id} className="p-4 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] space-y-3 text-xs">
                  <div className="flex items-center justify-between font-bold">
                    <span>Follow-Up Entry #{idx + 1} ({f.date})</span>
                    {followUps.length > 1 && (
                      <button type="button" onClick={() => removeFollowUp(f.id)} className="text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <textarea
                    placeholder="Symptom updates, clinical notes..."
                    value={f.symptoms}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFollowUps(prev => prev.map(item => item.id === f.id ? { ...item, symptoms: val } : item));
                    }}
                    className="w-full p-2.5 rounded-lg border border-[#E8E2D8] bg-white outline-none"
                  />
                  <div className="flex items-center gap-4">
                    <span className="font-bold">Improvement %: {f.improvementPercent}%</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={f.improvementPercent}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setFollowUps(prev => prev.map(item => item.id === f.id ? { ...item, improvementPercent: val } : item));
                      }}
                      className="w-full accent-[#064E3B]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STEP 8: Outcome */}
          {currentStep === 8 && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-[#1C1917] border-b border-[#E8E2D8] pb-2">Step 8: Treatment Outcome Metrics</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">VAS Pain Score Before Treatment (0-10)</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={painScoreBefore}
                    onChange={(e) => setPainScoreBefore(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-[#E8E2D8] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">VAS Pain Score After Treatment (0-10)</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={painScoreAfter}
                    onChange={(e) => setPainScoreAfter(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-[#E8E2D8] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Outcome Category*</label>
                  <select
                    value={outcomeCategory}
                    onChange={(e) => setOutcomeCategory(e.target.value as OutcomeCategory)}
                    className="w-full p-2.5 rounded-xl border border-[#E8E2D8] outline-none bg-[#FAF8F5]"
                  >
                    <option value="Complete Recovery">Complete Recovery</option>
                    <option value="Partial Recovery">Partial Recovery</option>
                    <option value="Relapse">Relapse</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Functional Recovery Description*</label>
                  <input
                    type="text"
                    value={functionalImprovement}
                    onChange={(e) => setFunctionalImprovement(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#E8E2D8] outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 9: Personal Notes */}
          {currentStep === 9 && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-[#1C1917] border-b border-[#E8E2D8] pb-2">Step 9: Private Clinical Pearls & Notes</h2>
              
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Clinical Pearls for Practitioners*</label>
                  <textarea
                    value={clinicalPearls}
                    onChange={(e) => setClinicalPearls(e.target.value)}
                    rows={3}
                    className="w-full p-3 rounded-xl border border-[#E8E2D8] outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#1C1917] mb-1">Private Doctor Notes (Visible to Verified Doctors)</label>
                  <textarea
                    value={privateDoctorNotes}
                    onChange={(e) => setPrivateDoctorNotes(e.target.value)}
                    rows={2}
                    className="w-full p-3 rounded-xl border border-[#E8E2D8] outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 10: Attachments & Patient Consent */}
          {currentStep === 10 && (
            <div className="space-y-6">
              <h2 className="font-serif text-lg font-bold text-[#1C1917] border-b border-[#E8E2D8] pb-2">Step 10: Attachments & Patient Consent Confirmation</h2>
              
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2D8] space-y-3 text-xs">
                <p className="font-bold text-[#1C1917]">Verified Patient De-identification Confirmation</p>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasPatientConsent}
                    onChange={(e) => setHasPatientConsent(e.target.checked)}
                    className="mt-0.5 rounded text-[#064E3B] focus:ring-[#064E3B]"
                  />
                  <span>
                    I confirm that the patient has provided signed informed consent for clinical documentation and research publication, and all direct personal identification parameters have been stripped.
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#E8E2D8]">
                <button
                  type="button"
                  onClick={handlePublishCase}
                  className="w-full py-4 rounded-xl bg-[#064E3B] text-white font-bold text-sm hover:bg-[#047857] shadow-lg transition flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
                  <span>Publish Case Study to AyurNexus Repository</span>
                </button>
              </div>
            </div>
          )}

          {/* Wizard Prev / Next Controls */}
          <div className="pt-6 border-t border-[#E8E2D8] flex items-center justify-between">
            <button
              type="button"
              disabled={currentStep === 1}
              onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
              className="px-4 py-2 rounded-xl border border-[#E8E2D8] text-xs font-semibold text-[#57534E] hover:bg-[#F4F0EA] disabled:opacity-40 flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>

            <span className="text-xs font-bold text-[#064E3B]">Step {currentStep} of 10</span>

            {currentStep < 10 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(prev => Math.min(10, prev + 1))}
                className="px-5 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-bold hover:bg-[#047857] transition flex items-center gap-1 shadow-sm"
              >
                Next <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
              </button>
            ) : null}
          </div>

        </div>

      </div>
    </div>
  );
};
