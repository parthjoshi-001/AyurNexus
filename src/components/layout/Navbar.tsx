import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AyurNexusLogo } from '../common/AyurNexusLogo';
import { motion } from 'motion/react';

export const Navbar: React.FC = () => {
  const { activeTab, setActiveTab, userRole, currentUser, logout } = useApp();
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  const handleLinkClick = (tab: string) => {
    setActiveTab(tab);
  };

  const navLinks = [
    { id: 'landing', label: 'Home' },
    { id: 'search', label: 'Search Cases' },
    { id: 'community', label: 'Peer Network' },
    { id: 'about', label: 'About' }
  ];

  return (
    <motion.header 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-4 left-0 right-0 z-50 mx-auto w-[92%] max-w-7xl rounded-2xl bg-white/25 backdrop-blur-md border border-white/20 shadow-lg transition-colors"
    >
      <div className="w-full px-6 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between h-20">
          
          {/* Top Left: Logo + Brand Name */}
          <div 
            onClick={() => handleLinkClick('landing')}
            className="cursor-pointer select-none py-1"
          >
            <AyurNexusLogo size="md" />
          </div>

          {/* Center Links with Sliding Hover Pill */}
          <nav 
            className="hidden md:flex items-center space-x-2"
            onMouseLeave={() => setHoveredLink(null)}
          >
            {navLinks.map((link) => (
              <motion.button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                onMouseEnter={() => setHoveredLink(link.id)}
                whileTap={{ scale: 0.95 }}
                className={`relative px-4 py-2 text-sm antialiased tracking-wide transition-colors cursor-pointer rounded-xl outline-none ${
                  activeTab === link.id
                    ? 'text-[#111111] font-semibold'
                    : 'text-[#4B5563] font-medium hover:text-[#111111]'
                }`}
              >
                {hoveredLink === link.id && (
                  <motion.div
                    layoutId="navbar-hover-pill"
                    className="absolute inset-0 bg-slate-200/60 rounded-xl -z-10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 30,
                      mass: 0.8
                    }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </motion.button>
            ))}
          </nav>

          {/* Top Right: Single Doctor Login Button with rounded borders */}
          <div className="flex items-center">
            {(!currentUser || userRole === 'guest') && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleLinkClick('login')}
                className="px-5 py-2.5 rounded-full border border-white/40 bg-white/50 backdrop-blur-md text-[#333333] text-xs sm:text-sm font-medium hover:bg-white/80 transition shadow-2xs cursor-pointer"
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
                  className="text-xs text-[#111111] hover:text-[#333333] cursor-pointer"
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
                  className="text-xs text-[#111111] hover:text-[#333333] cursor-pointer"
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