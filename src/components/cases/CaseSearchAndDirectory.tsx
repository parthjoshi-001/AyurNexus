import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { AgniType, OutcomeCategory, PrakritiType } from '../../types';
import { 
  Search, 
  Filter, 
  ShieldCheck, 
  Bookmark, 
  Eye, 
  CheckCircle2, 
  SlidersHorizontal, 
  X, 
  ChevronRight,
  BookOpen
} from 'lucide-react';

export const CaseSearchAndDirectory: React.FC = () => {
  const { cases, openCaseDetail, bookmarks, toggleBookmark } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPrakriti, setSelectedPrakriti] = useState<string>('All');
  const [selectedAgni, setSelectedAgni] = useState<string>('All');
  const [selectedOutcome, setSelectedOutcome] = useState<string>('All');
  const [selectedGender, setSelectedGender] = useState<string>('All');
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      // Search term
      const query = searchQuery.toLowerCase().trim();
      const matchesQuery = !query || 
        c.title.toLowerCase().includes(query) ||
        c.disease.ayurvedicName.toLowerCase().includes(query) ||
        (c.disease.modernName && c.disease.modernName.toLowerCase().includes(query)) ||
        c.doctorName.toLowerCase().includes(query) ||
        c.treatment.medicines.some(m => m.medicineName.toLowerCase().includes(query));

      // Prakriti
      const matchesPrakriti = selectedPrakriti === 'All' || c.assessment.prakriti === selectedPrakriti;
      
      // Agni
      const matchesAgni = selectedAgni === 'All' || c.assessment.agni === selectedAgni;

      // Outcome
      const matchesOutcome = selectedOutcome === 'All' || c.outcome.outcomeCategory === selectedOutcome;

      // Gender
      const matchesGender = selectedGender === 'All' || c.patient.gender === selectedGender;

      return matchesQuery && matchesPrakriti && matchesAgni && matchesOutcome && matchesGender;
    });
  }, [cases, searchQuery, selectedPrakriti, selectedAgni, selectedOutcome, selectedGender]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedPrakriti('All');
    setSelectedAgni('All');
    setSelectedOutcome('All');
    setSelectedGender('All');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E2D8] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-1">
              Verified Ayurvedic Case Repository
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#1C1917]">Search Clinical Cases</h1>
            <p className="text-xs text-[#78716C] mt-0.5">Explore peer-documented successful treatment cases with Ashtavidha Pariksha & Panchakarma logs.</p>
          </div>

          <div className="text-xs text-[#57534E] bg-[#FAF8F5] px-3.5 py-2 rounded-xl border border-[#E8E2D8] font-medium">
            Showing <strong className="text-[#064E3B]">{filteredCases.length}</strong> of <strong className="text-[#1C1917]">{cases.length}</strong> Verified Cases
          </div>
        </div>

        {/* Universal Search Bar & Filter Toggle */}
        <div className="bg-white p-4 rounded-2xl border border-[#E8E2D8] shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-5 h-5 text-[#064E3B] absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search disease (Sandhigata Vata), medicine (Rasnadi Guggulu), modern term (Osteoarthritis), or doctor..."
                className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-[#E8E2D8] text-xs outline-none focus:ring-2 focus:ring-[#064E3B] bg-[#FAF8F5] text-[#1C1917]"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-3 text-[#78716C] hover:text-[#1C1917]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFilterPanel(!showFilterPanel)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 border w-full sm:w-auto ${
                showFilterPanel || selectedPrakriti !== 'All' || selectedAgni !== 'All' || selectedOutcome !== 'All'
                  ? 'bg-[#064E3B] text-white border-[#064E3B]'
                  : 'bg-[#FAF8F5] text-[#1C1917] border-[#E8E2D8] hover:bg-[#F4F0EA]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Multi-Facet Filters</span>
            </button>
          </div>

          {/* Filter Panel Drawer */}
          {showFilterPanel && (
            <div className="pt-4 border-t border-[#E8E2D8] grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-bold text-[#1C1917] mb-1">Prakriti</label>
                <select
                  value={selectedPrakriti}
                  onChange={(e) => setSelectedPrakriti(e.target.value)}
                  className="w-full p-2 rounded-lg border border-[#E8E2D8] bg-[#FAF8F5] outline-none"
                >
                  <option value="All">All Prakriti</option>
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
                <label className="block font-bold text-[#1C1917] mb-1">Agni Status</label>
                <select
                  value={selectedAgni}
                  onChange={(e) => setSelectedAgni(e.target.value)}
                  className="w-full p-2 rounded-lg border border-[#E8E2D8] bg-[#FAF8F5] outline-none"
                >
                  <option value="All">All Agni Types</option>
                  <option value="Sama Agni">Sama Agni</option>
                  <option value="Manda Agni">Manda Agni</option>
                  <option value="Tikshna Agni">Tikshna Agni</option>
                  <option value="Visham Agni">Visham Agni</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#1C1917] mb-1">Outcome Category</label>
                <select
                  value={selectedOutcome}
                  onChange={(e) => setSelectedOutcome(e.target.value)}
                  className="w-full p-2 rounded-lg border border-[#E8E2D8] bg-[#FAF8F5] outline-none"
                >
                  <option value="All">All Outcomes</option>
                  <option value="Complete Recovery">Complete Recovery</option>
                  <option value="Partial Recovery">Partial Recovery</option>
                  <option value="Relapse">Relapse</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#1C1917] mb-1">Gender</label>
                <select
                  value={selectedGender}
                  onChange={(e) => setSelectedGender(e.target.value)}
                  className="w-full p-2 rounded-lg border border-[#E8E2D8] bg-[#FAF8F5] outline-none"
                >
                  <option value="All">All Genders</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="sm:col-span-4 flex justify-end">
                <button
                  onClick={resetFilters}
                  className="text-xs text-[#064E3B] font-bold hover:underline"
                >
                  Reset All Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Case Cards Grid */}
        {filteredCases.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-[#E8E2D8] text-center space-y-3">
            <BookOpen className="w-10 h-10 text-[#A8A29E] mx-auto" />
            <h3 className="font-serif text-lg font-bold text-[#1C1917]">No Matching Cases Found</h3>
            <p className="text-xs text-[#78716C] max-w-sm mx-auto">
              Try adjusting your search query or resetting filters to explore other verified Ayurvedic cases.
            </p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-bold"
            >
              Reset Search & Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCases.map((c) => {
              const isBookmarked = bookmarks.includes(c.id);

              return (
                <div
                  key={c.id}
                  className="bg-white rounded-2xl border border-[#E8E2D8] p-6 hover:shadow-lg transition flex flex-col justify-between space-y-4 group relative"
                >
                  <div>
                    {/* Header tags */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="px-2.5 py-1 rounded-md bg-[#064E3B]/10 text-[#064E3B] text-[11px] font-bold truncate">
                        {c.disease.category}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          {c.outcome.outcomeCategory}
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(c.id);
                          }}
                          className={`p-1.5 rounded-lg border transition ${
                            isBookmarked
                              ? 'bg-[#D4AF37] text-white border-[#D4AF37]'
                              : 'bg-white text-[#78716C] border-[#E8E2D8] hover:text-[#1C1917]'
                          }`}
                          title={isBookmarked ? "Remove Bookmark" : "Bookmark Case"}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 
                      onClick={() => openCaseDetail(c.id)}
                      className="font-serif text-base font-bold text-[#1C1917] group-hover:text-[#064E3B] transition cursor-pointer line-clamp-2 leading-snug"
                    >
                      {c.title}
                    </h3>

                    {/* Modern name & Pariksha Parameters */}
                    <div className="mt-3 text-xs text-[#57534E] space-y-1.5 bg-[#FAF8F5] p-3 rounded-xl border border-[#E8E2D8]">
                      <p><strong className="text-[#1C1917]">Modern:</strong> {c.disease.modernName || 'N/A'}</p>
                      <p><strong className="text-[#1C1917]">Prakriti:</strong> {c.assessment.prakriti} | <strong className="text-[#1C1917]">Agni:</strong> {c.assessment.agni}</p>
                      <p><strong className="text-[#1C1917]">Key Formulation:</strong> {c.treatment.medicines[0]?.medicineName || 'N/A'}</p>
                    </div>
                  </div>

                  {/* Doctor Info & Action */}
                  <div className="pt-3 border-t border-[#F4F0EA] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <img
                        src={c.doctorAvatar}
                        alt={c.doctorName}
                        className="w-7 h-7 rounded-full object-cover border border-[#D4AF37]"
                      />
                      <div>
                        <div className="font-bold text-[#1C1917] flex items-center gap-1">
                          {c.doctorName} <ShieldCheck className="w-3 h-3 text-[#047857]" />
                        </div>
                        <div className="text-[10px] text-[#78716C]">{c.doctorQualification}</div>
                      </div>
                    </div>

                    <button
                      onClick={() => openCaseDetail(c.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-bold text-[11px] hover:bg-[#047857] transition"
                    >
                      View Report
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};
