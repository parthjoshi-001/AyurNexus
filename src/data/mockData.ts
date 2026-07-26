import { ClinicalCase, DoctorProfile, NotificationItem } from '../types';

export const INITIAL_DOCTORS: DoctorProfile[] = [
  {
    id: 'doc-aarav-1',
    fullName: 'Dr. Aarav Sharma',
    email: 'dr.aarav@ayurnexus.org',
    phone: '+91 98765 43210',
    country: 'India',
    state: 'Delhi',
    qualification: 'BAMS',
    registrationNumber: 'DBC-AY-8821',
    medicalCouncil: 'Delhi Bharatiya Chikitsa Parishad',
    experienceYears: 8,
    specialization: 'Kayachikitsa',
    hospitalClinic: 'Ayurveda Health Care Center, New Delhi',
    degreeCertUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800',
    registrationCertUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800',
    govtIdUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800',
    status: 'verified',
    avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    bio: 'BAMS practitioner with 8 years of clinical expertise in Kayachikitsa (Internal Medicine) specializing in Vata Vyadhi management.',
    followersCount: 0,
    viewsCount: 1,
    bookmarksCount: 0,
    casesUploadedCount: 1,
    joinedDate: '2026-01-01'
  }
];

export const INITIAL_PENDING_DOCTORS: DoctorProfile[] = [];

export const INITIAL_CASES: ClinicalCase[] = [
  {
    id: 'case-demo-1',
    title: 'Management of Gridhrasi (Sciatica) with Kati Basti, Trayodashanga Guggulu & Matra Basti',
    createdAt: '2026-06-15',
    updatedAt: '2026-07-20',
    doctorId: 'doc-aarav-1',
    doctorName: 'Dr. Aarav Sharma',
    doctorQualification: 'BAMS',
    doctorSpecialization: 'Kayachikitsa',
    doctorAvatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    doctorLocation: 'New Delhi, India',
    isVerifiedDoctor: true,
    disease: {
      ayurvedicName: 'Gridhrasi (Vata-Kaphaja)',
      modernName: 'Sciatica / Lumbar Radiculopathy (L4-L5)',
      imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800',
      category: 'Vata Vyadhi'
    },
    patient: {
      age: 45,
      gender: 'Male',
      occupation: 'Accountant (Sedentary Desk Worker)',
      heightCm: 172,
      weightKg: 70,
      bmi: 23.7,
      region: 'Urban (New Delhi)',
      diet: 'Vegetarian',
      lifestyle: 'Sedentary, minimal daily exercise',
      addictionHistory: 'None'
    },
    assessment: {
      prakriti: 'Vata-Kapha',
      vikriti: 'Vata (Pradhana) with Kapha Anubandha',
      dosha: 'Vyana & Apana Vayu with Kleshaka Kapha Dushti',
      dushya: 'Kandara, Snayu, Mamsa, Asthi',
      agni: 'Visham Agni',
      ama: 'Nirama (Ama absent)',
      kostha: 'Krura',
      sara: 'Madhyama',
      satva: 'Madhyama',
      satmya: 'Satmya to Warm Foods',
      bala: 'Madhyama',
      vaya: 'Madhyamavastha',
      desha: 'Sadharana Desha',
      kala: 'Hemanta Ritu',
      srotas: 'Asthivaha & Majjavaha Srotas',
      rogaMarga: 'Madhyama Roga Marga',
      samprapti: 'Vata Prakopa in Apana region leading to Stambha, Ruk, Toda, and Spandana radiating from Sphik (buttock) to Kati, Uru, Janu, Jangha, and Pada.'
    },
    history: {
      chiefComplaints: 'Neuralgic radiating pain from lower back to left leg, tingling sensation in toes, stiffness on walking for past 6 months.',
      historyOfPresentIllness: 'Gradual onset aggravated by prolonged sitting and heavy lifting. Analgesics gave temporary relief.',
      pastHistory: 'No history of hypertension or diabetes mellitus.',
      familyHistory: 'No significant family history of spinal disorders.',
      investigations: [
        { type: 'MRI', title: 'MRI Lumbar Spine: L4-L5 posterior disc protrusion with S1 nerve root indentation', date: '2026-06-01' }
      ]
    },
    diagnosis: {
      ayurvedicDiagnosis: 'Gridhrasi (Vata-Kaphaja)',
      modernDiagnosis: 'Sciatica / Lumbar Radiculopathy (L4-L5 Disc Protrusion)',
      clinicalReasoning: 'Sphik-Purbat Kati-Uru-Janu-Jangha-Pada Kramat Vedana radiating pattern matching classical Sushruta Nidana for Gridhrasi.',
      differentialDiagnosis: 'Katigraha (ruled out due to presence of leg radiation).'
    },
    treatment: {
      medicines: [
        {
          id: 'med-1',
          date: '2026-06-15',
          medicineName: 'Trayodashanga Guggulu',
          dosage: '2 tablets (500mg each)',
          dosageForm: 'Vati (Tablet)',
          ingredients: 'Abha, Ashwagandha, Hapusha, Guduchi, Shatavari, Gokshura, Rasna, Shatahva, Devadaru, Katuka, Vriddhadaru, Shunthi, Guggulu',
          timing: 'After meals (Twice daily)',
          duration: '45 days',
          anupana: 'Warm Water',
          reasonForPrescription: 'Kati-Majja Vatahara, Vedanasthapana, Snayu-Balya'
        },
        {
          id: 'med-2',
          date: '2026-06-15',
          medicineName: 'Rasnasaptaka Kashayam',
          dosage: '15ml twice daily',
          dosageForm: 'Kashaya (Decoction)',
          ingredients: 'Rasna, Gokshura, Eranda, Devadaru, Punarnava, Guduchi, Aragvadha',
          timing: 'Before meals',
          duration: '30 days',
          anupana: 'Warm Water',
          reasonForPrescription: 'Shoolaprashamana, Anulomana'
        }
      ],
      panchakarma: [
        {
          id: 'pk-1',
          procedure: 'Kati Basti with Sahacharadi Taila',
          materialsUsed: 'Masha paste ring, warm Sahacharadi Taila pool over L4-S1 lumbar zone',
          timeOfDay: 'Morning (09:00 AM)',
          duration: '30 minutes daily for 14 consecutive days',
          observations: 'Marked reduction in stiffness and radiating pain intensity by Day 7.'
        },
        {
          id: 'pk-2',
          procedure: 'Matra Basti with Eranda Sneha & Sahacharadi Taila',
          materialsUsed: 'Sahacharadi Taila 50ml + Eranda Taila 10ml',
          timeOfDay: 'Post-lunch',
          duration: '7 consecutive days',
          observations: 'Achieved Vata Anulomana and bowel regularity.'
        }
      ],
      dietPathya: [
        'Warm unctuous meals (Snigdha Ahara)',
        'Garlic cooked in cow milk (Rasona Ksheera)',
        'Lukewarm water for drinking'
      ],
      dietApathya: [
        'Cold drinks, ice creams, cold water',
        'Dry snacks (Ruksha Ahara like kurmura, roasted chickpeas)',
        'Heavy fermented foods'
      ],
      lifestyleAdvice: [
        'Maintain lumbar support cushion while sitting at desk',
        'Avoid forward bending and heavy lifting',
        'Daily local Abhyanga with warm Sahacharadi Taila'
      ],
      yogaExercises: [
        'Bhujangasana (Cobra pose) - 5 repetitions gently',
        'Kati Chakrasana',
        'Anulom Vilom Pranayama (15 mins daily)'
      ]
    },
    followUps: [
      {
        id: 'fu-1',
        date: '2026-07-01',
        symptoms: 'Post-Panchakarma Day 14. Radiating pain VAS reduced from 8/10 to 3/10. Straight Leg Raise (SLR) test improved from 35° to 70°.',
        improvementPercent: 70,
        changesInMedicines: 'Continued Trayodashanga Guggulu 2 tabs bd.',
        doctorNotes: 'Patient able to walk 1 km comfortably.'
      },
      {
        id: 'fu-2',
        date: '2026-07-20',
        symptoms: '45 Days Follow-Up. Pain VAS score 1/10. Full SLR (90°) achieved with no nerve stretch pain.',
        improvementPercent: 90,
        changesInMedicines: 'Reduced Trayodashanga Guggulu to 1 tab bd maintenance.',
        doctorNotes: 'Complete functional recovery. Resumed full office duty without pain.'
      }
    ],
    outcome: {
      painScoreBefore: 8,
      painScoreAfter: 1,
      romBefore: 'SLR restricted to 35° on left side due to nerve pain',
      romAfter: 'SLR achieved 90° without discomfort',
      functionalImprovement: 'Patient can sit for 2 hours comfortably and walk long distances without radicular distress.',
      outcomeCategory: 'Complete Recovery'
    },
    personalNotes: {
      privateDoctorNotes: 'Kati Basti locally pacifies Sthanika Vata while Matra Basti provides systemic nerve nourishment.',
      advice: 'Sustain posture care during desk work.',
      precautions: 'Do not lift heavy weights exceeding 5 kg.',
      clinicalPearls: 'Adding Eranda Taila 10ml to Matra Basti significantly accelerates Apana Vayu Anulomana in Gridhrasi.'
    },
    attachments: [
      { id: 'att-1', name: 'MRI_Lumbar_Spine_Report.pdf', type: 'MRI', url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800', size: '2.8 MB' }
    ],
    hasPatientConsent: true,
    stats: { views: 10, bookmarksCount: 0, likesCount: 0 },
    comments: []
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];
