import React from 'react';
import { useApp } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { setActiveTab } = useApp();

  return (
    <footer className="w-full bg-white/25 backdrop-blur-md border-t border-white/20 py-6 px-6 sm:px-8 lg:px-12 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-normal text-[#6C757D]">
        
        {/* Left Side */}
        <div>
          © 2026 AyurNexus. All rights reserved.
        </div>

        {/* Right Side */}
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-6 gap-y-2">
          <button 
            onClick={() => setActiveTab('about')}
            className="hover:text-[#333333] transition cursor-pointer"
          >
            Privacy Policy
          </button>
          <button 
            onClick={() => setActiveTab('about')}
            className="hover:text-[#333333] transition cursor-pointer"
          >
            Terms of Service
          </button>
          <span className="hidden sm:inline text-slate-300">•</span>
          <span>Rooted in ancient wisdom, built in India.</span>
        </div>

      </div>
    </footer>
  );
};