import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { db } from '../../lib/firebaseConfig';
import { collection, onSnapshot } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  SlidersHorizontal, 
  ChevronDown, 
  X, 
  ArrowRight,
  BookOpen,
  Check
} from 'lucide-react';

// Filter Options Constants
const PRAKRITI_OPTIONS = [
  'All Prakriti',
  'Vata',
  'Pitta',
  'Kapha',
  'Vata-Pitta',
  'Pitta-Kapha',
  'Vata-Kapha',
  'Tridoshaja'
];

const GENDER_OPTIONS = [
  'All Genders',
  'Male',
  'Female',
  'Other'
];

const AMA_OPTIONS = [
  'All Ama Status',
  'Sama',
  'Nirama'
];

interface CustomDropdownProps {
  label: string;
  value: string;
  options: string[];
  onChange: (val: string) => void;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({ label, value, options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative text-left w-full" ref={dropdownRef}>
      <label className="block text-[11px] font-medium text-[#6C757D] uppercase tracking-wider mb-1.5 px-1">
        {label}
      </label>
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2.5 rounded-[12px] bg-white border border-[#E5E5E5] text-xs font-medium text-[#333333] hover:border-slate-300 hover:shadow-2xs transition-all cursor-pointer"
      >
        <span className="truncate">{value}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ml-1 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute z-50 w-full min-w-[180px] bg-white rounded-[12px] border border-[#E5E5E5] shadow-lg py-1 max-h-56 overflow-y-auto left-0"
          >
            {options.map((opt) => {
              const isSelected = opt === value;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition cursor-pointer ${
                    isSelected ? 'bg-[#F5F5F5] font-semibold text-[#333333]' : 'text-slate-600 hover:bg-[#FAFAFA] hover:text-[#333333]'
                  }`}
                >
                  <span className="truncate">{opt}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#333333] shrink-0 ml-2" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const CaseSearchAndDirectory: React.FC = () => {
  const { cases: contextCases, openCaseDetail } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPrakriti, setSelectedPrakriti] = useState<string>('All Prakriti');
  const [selectedGender, setSelectedGender] = useState<string>('All Genders');
  const [selectedAmaStatus, setSelectedAmaStatus] = useState<string>('All Ama Status');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [firestoreCases, setFirestoreCases] = useState<any[]>([]);

  // Real-time onSnapshot listener for Firestore Cases collection
  useEffect(() => {
    try {
      const casesRef = collection(db, 'Cases');
      const unsubscribe = onSnapshot(casesRef, (snapshot) => {
        const docs = snapshot.docs.map(docSnap => ({
          id: docSnap.id,
          ...docSnap.data()
        }));
        setFirestoreCases(docs);
      }, (err) => {
        console.warn('CaseSearchAndDirectory onSnapshot notice:', err);
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn('Firestore subscription error in CaseSearchAndDirectory:', e);
    }
  }, []);

  // Merge context cases and real-time firestore cases
  const allCases = useMemo(() => {
    const map = new Map<string, any>();
    contextCases.forEach(c => map.set(c.id, c));
    firestoreCases.forEach(c => map.set(c.id, c));
    return Array.from(map.values());
  }, [contextCases, firestoreCases]);

  const filteredCases = useMemo(() => {
    return allCases.filter((c) => {
      // Ensure visibility for status: "published" or "approved" (or untagged)
      const matchesStatus = !c.status || c.status === 'published' || c.status === 'approved';
      if (!matchesStatus) return false;

      const query = searchQuery.toLowerCase().trim();
      const matchesQuery = !query || 
        c.title?.toLowerCase().includes(query) ||
        c.disease?.ayurvedicName?.toLowerCase().includes(query) ||
        (c.disease?.modernName && c.disease.modernName.toLowerCase().includes(query)) ||
        c.doctorName?.toLowerCase().includes(query) ||
        (c.treatment?.medicines && c.treatment.medicines.some((m: any) => m.medicineName?.toLowerCase().includes(query)));

      const matchesPrakriti = selectedPrakriti === 'All Prakriti' || c.assessment?.prakriti === selectedPrakriti;
      const matchesGender = selectedGender === 'All Genders' || c.patient?.gender === selectedGender;
      
      let matchesAma = true;
      if (selectedAmaStatus === 'Sama') {
        const amaText = (c.assessment?.ama || '').toLowerCase();
        matchesAma = amaText.includes('sama') && !amaText.includes('nirama');
      } else if (selectedAmaStatus === 'Nirama') {
        const amaText = (c.assessment?.ama || '').toLowerCase();
        matchesAma = amaText.includes('nirama');
      }

      return matchesQuery && matchesPrakriti && matchesGender && matchesAma;
    });
  }, [allCases, searchQuery, selectedPrakriti, selectedGender, selectedAmaStatus]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedPrakriti('All Prakriti');
    setSelectedGender('All Genders');
    setSelectedAmaStatus('All Ama Status');
  };

  const hasActiveFilters = selectedPrakriti !== 'All Prakriti' || selectedGender !== 'All Genders' || selectedAmaStatus !== 'All Ama Status';

  // Format Ayurvedic Disease Name + Modern Name in brackets, e.g. "Gridhrasi (Sciatica)"
  const getFormattedDiseaseTitle = (c: any) => {
    let ayurName = c.disease?.ayurvedicName ? c.disease.ayurvedicName.split('(')[0].trim() : '';
    let modernName = c.disease?.modernName ? c.disease.modernName.split('/')[0].split('(')[0].trim() : '';

    if (ayurName && modernName) {
      return `${ayurName} (${modernName})`;
    }
    if (ayurName) return ayurName;
    return c.title;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="min-h-screen bg-[#F8F9FA] text-[#333333] py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
    >
      {/* Background Minimal Abstract Curves */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-40"
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M -100 200 C 300 50, 600 350, 1000 100 C 1200 0, 1500 250, 1700 100"
          stroke="#CBD5E1"
          strokeWidth="1.2"
        />
        <path
          d="M -200 650 C 200 800, 700 550, 1100 750 C 1300 850, 1500 700, 1700 600"
          stroke="#CBD5E1"
          strokeWidth="1.2"
        />
        <circle cx="1200" cy="300" r="450" stroke="#E2E8F0" strokeWidth="1" />
      </svg>

      <div className="max-w-6xl mx-auto space-y-10 relative z-10">
        
        {/* Glassmorphic Search Bar & Filters Section - High Z-Index so Dropdowns Float Above Cards */}
        <div className="max-w-3xl mx-auto space-y-3 relative z-[100]">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Search Input Container */}
            <motion.div 
              whileHover={{ scale: 1.005 }}
              className="relative flex-1 w-full bg-white/70 backdrop-blur-md rounded-full border border-[#E5E5E5] shadow-sm hover:shadow-md transition-all duration-300 flex items-center px-5 py-2.5"
            >
              <Search className="w-4 h-4 text-slate-400 shrink-0 mr-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search disease, medicine, or doctor..."
                className="w-full text-xs sm:text-sm text-[#333333] placeholder-slate-400 bg-transparent outline-none font-normal"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-[#333333] cursor-pointer ml-2"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </motion.div>

            {/* Filter Toggle Button */}
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowFilterPanel(!showFilterPanel)}
              className={`px-5 py-3 rounded-full text-xs font-medium transition-all flex items-center justify-center gap-2 border shadow-sm hover:shadow-md cursor-pointer w-full sm:w-auto shrink-0 ${
                showFilterPanel || hasActiveFilters
                  ? 'bg-[#333333] text-white border-[#333333]'
                  : 'bg-white/80 hover:bg-white text-[#333333] border-[#E5E5E5]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              )}
            </motion.button>
          </div>

          {/* Three Custom Dropdown Filters Panel */}
          <AnimatePresence>
            {showFilterPanel && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="relative z-[110] overflow-visible pt-2"
              >
                <div className="bg-white/90 backdrop-blur-md p-5 rounded-[24px] border border-[#E5E5E5] shadow-xl grid grid-cols-1 sm:grid-cols-3 gap-4 relative z-[110]">
                  <CustomDropdown
                    label="Prakriti"
                    value={selectedPrakriti}
                    options={PRAKRITI_OPTIONS}
                    onChange={setSelectedPrakriti}
                  />

                  <CustomDropdown
                    label="Gender"
                    value={selectedGender}
                    options={GENDER_OPTIONS}
                    onChange={setSelectedGender}
                  />

                  <CustomDropdown
                    label="Ama Status"
                    value={selectedAmaStatus}
                    options={AMA_OPTIONS}
                    onChange={setSelectedAmaStatus}
                  />

                  {hasActiveFilters && (
                    <div className="sm:col-span-3 flex justify-end pt-1">
                      <button
                        onClick={resetFilters}
                        className="text-xs text-[#6C757D] hover:text-[#333333] font-medium transition cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Square Case Cards Grid Layout - Strictly Lower Z-Index */}
        {filteredCases.length === 0 ? (
          <div className="bg-white p-12 sm:p-16 rounded-[24px] border border-[#E5E5E5] text-center space-y-4 shadow-sm max-w-xl mx-auto relative z-1">
            <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-base font-semibold text-[#333333]">No Matching Cases Found</h3>
            <p className="text-xs text-[#6C757D]">
              Try adjusting your search query or resetting filters to explore other verified Ayurvedic cases.
            </p>
            <button
              onClick={resetFilters}
              className="px-5 py-2 rounded-full bg-[#333333] text-white text-xs font-medium cursor-pointer hover:bg-slate-800 transition"
            >
              Reset Search & Filters
            </button>
          </div>
        ) : (
          <div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-1"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '24px'
            }}
          >
            {filteredCases.map((c) => {
              const titleText = getFormattedDiseaseTitle(c);

              return (
                <motion.div
                  key={c.id}
                  whileHover={{ y: -5, scale: 1.005 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  onClick={() => openCaseDetail(c.id)}
                  className="bg-[#FFFFFF] rounded-[20px] border border-[#E5E5E5] p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] hover:shadow-[0_16px_30px_-8px_rgba(0,0,0,0.08)] flex flex-col justify-between min-h-[220px] cursor-pointer relative group transition-all"
                >
                  <div className="space-y-2">
                    {/* Top - Heading */}
                    <h3 className="text-lg sm:text-xl font-semibold text-[#333333] tracking-tight group-hover:text-black transition-colors leading-snug">
                      {titleText}
                    </h3>

                    {/* Middle - Patient Data */}
                    <p className="text-xs font-normal text-[#6C757D]">
                      Prakriti: {c.assessment?.prakriti || 'Vata-Kapha'} &nbsp;|&nbsp; {c.patient?.age || '45'} Yrs / {c.patient?.gender || 'Male'}
                    </p>
                  </div>

                  {/* Bottom - Doctor Info & Action anchored to bottom */}
                  <div className="flex items-center justify-between pt-4 border-t border-[#F0F0F0] mt-4">
                    <div className="flex flex-col text-left truncate min-w-0 pr-2">
                      <span className="text-lg font-bold text-[#333333] truncate">
                        {c.doctorName}
                      </span>
                      <span className="text-[11px] text-[#6C757D] font-normal truncate">
                        {c.doctorQualification || 'BAMS'}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F5F5F5] group-hover:bg-slate-200 text-[#333333] text-xs font-medium transition cursor-pointer shrink-0 ml-2">
                      <span>View Full Report</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#333333] transition-transform duration-200 group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

      </div>
    </motion.div>
  );
};

