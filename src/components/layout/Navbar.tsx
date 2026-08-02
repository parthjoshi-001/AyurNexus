import React from 'react';
import { useApp } from '../../context/AppContext';
import { AyurNexusLogo } from '../common/AyurNexusLogo';
import { motion } from 'motion/react';

export const Navbar: React.FC = () => {
  const { activeTab, setActiveTab, userRole, currentUser, logout } = useApp();

  const handleLinkClick = (tab: string) => {
    setActiveTab(tab);
  };

  return (
    <motion.header 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-40 bg-[#FFFFFF]/90 backdrop-blur-md border-b border-[#E5E5E5] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between h-20">
          
          {/* Top Left: Logo + Brand Name */}
          <div 
            onClick={() => handleLinkClick('landing')}
            className="cursor-pointer select-none py-1"
          >
            <AyurNexusLogo size="md" />
          </div>

          {/* Center Links: Home, Search Cases, Peer Network, About (Clean text, NO icons, stickers, or underline designs) */}
          <nav className="hidden md:flex items-center space-x-8 lg:space-x-12">
            <button
              onClick={() => handleLinkClick('landing')}
              className={`text-sm transition-colors cursor-pointer ${
                activeTab === 'landing'
                  ? 'text-[#333333] font-semibold'
                  : 'text-[#6C757D] font-normal hover:text-[#333333]'
              }`}
            >
              Home
            </button>

            <button
              onClick={() => handleLinkClick('search')}
              className={`text-sm transition-colors cursor-pointer ${
                activeTab === 'search'
                  ? 'text-[#333333] font-semibold'
                  : 'text-[#6C757D] font-normal hover:text-[#333333]'
              }`}
            >
              Search Cases
            </button>

            <button
              onClick={() => handleLinkClick('community')}
              className={`text-sm transition-colors cursor-pointer ${
                activeTab === 'community'
                  ? 'text-[#333333] font-semibold'
                  : 'text-[#6C757D] font-normal hover:text-[#333333]'
              }`}
            >
              Peer Network
            </button>

            <button
              onClick={() => handleLinkClick('about')}
              className={`text-sm transition-colors cursor-pointer ${
                activeTab === 'about'
                  ? 'text-[#333333] font-semibold'
                  : 'text-[#6C757D] font-normal hover:text-[#333333]'
              }`}
            >
              About
            </button>
          </nav>

          {/* Top Right: Single Doctor Login Button with rounded borders */}
          <div className="flex items-center">
            {(!currentUser || userRole === 'guest') && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleLinkClick('login')}
                className="px-5 py-2.5 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] text-[#333333] text-xs sm:text-sm font-medium hover:bg-[#F5F5F5] transition shadow-2xs cursor-pointer"
              >
                Doctor Login
              </motion.button>
            )}

            {(currentUser && userRole === 'doctor') && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleLinkClick('dashboard')}
                  className="px-5 py-2.5 rounded-full border border-[#E5E5E5] bg-[#333333] text-white text-xs sm:text-sm font-medium hover:opacity-90 transition cursor-pointer"
                >
                  Doctor Dashboard
                </button>
                <button
                  onClick={logout}
                  className="text-xs text-[#6C757D] hover:text-[#333333] cursor-pointer"
                >
                  Logout
                </button>
              </div>
            )}

            {(currentUser && userRole === 'owner') && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleLinkClick('admin')}
                  className="px-5 py-2.5 rounded-full border border-[#E5E5E5] bg-[#333333] text-white text-xs sm:text-sm font-medium hover:opacity-90 transition cursor-pointer"
                >
                  Owner Panel
                </button>
                <button
                  onClick={logout}
                  className="text-xs text-[#6C757D] hover:text-[#333333] cursor-pointer"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </motion.header>
  );
};
