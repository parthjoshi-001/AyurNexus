import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AyurNexusLogo } from '../common/AyurNexusLogo';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Search, 
  PlusCircle, 
  Bell, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Users, 
  Settings, 
  Sparkles,
  ChevronDown,
  LayoutDashboard
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { 
    userRole, 
    currentUser, 
    activeTab, 
    setActiveTab, 
    switchRoleAndUser, 
    notifications, 
    markNotificationsAsRead, 
    logout,
    pendingDoctors,
    openDoctorProfile
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read);

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-[#E8E2D8] transition-all shadow-xs">
      {/* Demo Evaluator Bar */}
      <div className="bg-[#0F172A] text-[#FAF8F5] text-xs py-1.5 px-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 font-semibold text-[#F59E0B]">
            <Sparkles className="w-3.5 h-3.5" /> AyurNexus Beta Evaluator:
          </span>
          <span className="hidden sm:inline text-slate-400">Verified Doctor & Owner Dashboard Demonstration</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => switchRoleAndUser('guest')}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-all ${
              userRole === 'guest' 
                ? 'bg-[#D97706] text-white font-semibold shadow-xs' 
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Guest View
          </button>
          <button
            onClick={() => switchRoleAndUser('doctor', 'doc-aarav-1')}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-all flex items-center gap-1 ${
              userRole === 'doctor'
                ? 'bg-emerald-600 text-white font-semibold shadow-xs' 
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <ShieldCheck className="w-3 h-3 text-emerald-300" /> Dr. Aarav Sharma (Verified Doctor)
          </button>
          {userRole === 'admin' && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-600 text-white shadow-xs flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-amber-300" /> Owner Controls Active
            </span>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Branding with AyurNexusLogo */}
          <div 
            onClick={() => handleTabClick(userRole === 'guest' ? 'landing' : 'dashboard')}
            className="cursor-pointer group select-none py-1"
          >
            <AyurNexusLogo size="md" showText={true} showTagline={true} />
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <button
              onClick={() => handleTabClick('landing')}
              className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'landing' 
                  ? 'text-[#064E3B] font-semibold' 
                  : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3EFE6]/60'
              }`}
            >
              Overview
              {activeTab === 'landing' && (
                <motion.div
                  layoutId="activeTabUnderline"
                  className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#064E3B] rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>

            <button
              onClick={() => handleTabClick('search')}
              className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'search' 
                  ? 'text-[#064E3B] font-semibold' 
                  : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3EFE6]/60'
              }`}
            >
              <Search className="w-4 h-4 text-[#064E3B]" />
              <span>Search Cases</span>
              {activeTab === 'search' && (
                <motion.div
                  layoutId="activeTabUnderline"
                  className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#064E3B] rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>

            {userRole === 'doctor' && (
              <>
                <button
                  onClick={() => handleTabClick('dashboard')}
                  className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    activeTab === 'dashboard' 
                      ? 'text-[#064E3B] font-semibold' 
                      : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3EFE6]/60'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-[#D97706]" />
                  <span>Dashboard</span>
                  {activeTab === 'dashboard' && (
                    <motion.div
                      layoutId="activeTabUnderline"
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#064E3B] rounded-full"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleTabClick('upload')}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
                    activeTab === 'upload' 
                      ? 'bg-[#D97706] text-white shadow-md' 
                      : 'text-[#B45309] bg-[#D97706]/10 hover:bg-[#D97706]/20 border border-[#D97706]/30'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Upload Case</span>
                  {currentUser?.status !== 'verified' && (
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" title="Requires verification" />
                  )}
                </motion.button>
              </>
            )}

            <button
              onClick={() => handleTabClick('community')}
              className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'community' 
                  ? 'text-[#064E3B] font-semibold' 
                  : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3EFE6]/60'
              }`}
            >
              <Users className="w-4 h-4 text-[#064E3B]" />
              <span>Peer Network</span>
              {activeTab === 'community' && (
                <motion.div
                  layoutId="activeTabUnderline"
                  className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#064E3B] rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>

            {userRole === 'admin' && (
              <button
                onClick={() => handleTabClick('admin')}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
                  activeTab === 'admin' 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'text-indigo-700 bg-indigo-50 hover:bg-indigo-100 font-semibold'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Panel</span>
                {pendingDoctors.length > 0 && (
                  <span className="px-1.5 py-0.2 bg-red-500 text-white rounded-full text-[10px] font-bold">
                    {pendingDoctors.length}
                  </span>
                )}
              </button>
            )}
          </nav>

          {/* Right Action Buttons & User Menu */}
          <div className="flex items-center gap-2">
            {/* Notification Bell */}
            <div className="relative">
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  setNotifDropdownOpen(!notifDropdownOpen);
                  setProfileDropdownOpen(false);
                  if (!notifDropdownOpen && unreadNotifs.length > 0) {
                    markNotificationsAsRead();
                  }
                }}
                className="p-2 rounded-xl text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3EFE6] relative transition"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-amber-500 rounded-full ring-2 ring-[#FAF8F5] animate-ping" />
                )}
              </motion.button>

              {/* Notification Popover */}
              <AnimatePresence>
                {notifDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 glass-panel rounded-2xl shadow-2xl z-50 p-4 border border-[#E5DFC9]"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-[#E8E2D8]">
                      <h3 className="font-serif font-bold text-sm text-[#064E3B]">Clinical Notifications</h3>
                      <span className="text-xs text-[#78716C]">{notifications.length} total</span>
                    </div>
                    <div className="mt-2 space-y-2 max-h-72 overflow-y-auto pr-1">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-[#78716C] py-4 text-center">No notifications yet.</p>
                      ) : (
                        notifications.map(n => (
                          <div 
                            key={n.id}
                            className={`p-3 rounded-xl border text-xs transition ${
                              n.read ? 'bg-[#FAF8F5] border-[#E8E2D8]' : 'bg-[#D97706]/10 border-[#D97706]/30 shadow-xs'
                            }`}
                          >
                            <div className="flex items-center justify-between font-semibold text-[#1C1917]">
                              <span>{n.title}</span>
                              <span className="text-[10px] text-[#A8A29E] font-normal">{n.date}</span>
                            </div>
                            <p className="text-[#57534E] mt-1 leading-relaxed">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Profile or Guest Login CTA */}
            {userRole === 'guest' ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleTabClick('login')}
                  className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-[#1C1917] hover:bg-[#F3EFE6] transition"
                >
                  Doctor Login
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleTabClick('register')}
                  className="px-4 py-1.5 rounded-lg text-sm font-semibold bg-[#064E3B] text-white hover:bg-[#047857] shadow-sm transition"
                >
                  Register Doctor
                </motion.button>
              </div>
            ) : userRole === 'admin' ? (
              <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-200">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-semibold text-indigo-900">Platform Admin</span>
                <button
                  onClick={logout}
                  className="ml-2 text-slate-500 hover:text-red-600 transition"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="relative">
                <button
                  onClick={() => {
                    setProfileDropdownOpen(!profileDropdownOpen);
                    setNotifDropdownOpen(false);
                  }}
                  className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-[#F3EFE6] border border-[#E5DFC9] transition bg-white/60"
                >
                  <img
                    src={currentUser?.avatarUrl || "https://images.unsplash.com/photo-1594824813566-7885a3961afd?auto=format&fit=crop&q=80&w=400"}
                    alt={currentUser?.fullName}
                    className="w-8 h-8 rounded-lg object-cover border border-[#D97706]/50 shadow-xs"
                  />
                  <div className="text-left hidden lg:block">
                    <div className="text-xs font-bold text-[#1C1917] truncate max-w-[120px]">
                      {currentUser?.fullName}
                    </div>
                    <div className="text-[10px] flex items-center gap-1">
                      {currentUser?.status === 'verified' ? (
                        <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                          <ShieldCheck className="w-2.5 h-2.5" /> Verified
                        </span>
                      ) : (
                        <span className="text-amber-600 font-semibold flex items-center gap-0.5">
                          <ShieldAlert className="w-2.5 h-2.5" /> Pending
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#78716C]" />
                </button>

                {/* Profile Dropdown */}
                <AnimatePresence>
                  {profileDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-64 glass-panel rounded-2xl shadow-2xl z-50 p-2 space-y-1 border border-[#E5DFC9]"
                    >
                      <div className="p-3 bg-[#F3EFE6] rounded-xl border border-[#E5DFC9]">
                        <p className="text-xs font-bold text-[#064E3B]">{currentUser?.fullName}</p>
                        <p className="text-[11px] text-[#78716C]">{currentUser?.qualification}</p>
                        <div className="mt-2 flex items-center gap-1.5 text-[10px]">
                          {currentUser?.status === 'verified' ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-300 flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3 text-emerald-700" /> Verified Practitioner
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold border border-amber-300 flex items-center gap-1">
                              <ShieldAlert className="w-3 h-3 text-amber-700" /> Verification Pending
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          if (currentUser) openDoctorProfile(currentUser.id);
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#1C1917] hover:bg-[#F3EFE6] flex items-center gap-2 transition"
                      >
                        <User className="w-3.5 h-3.5 text-[#064E3B]" />
                        <span>My Doctor Profile</span>
                      </button>

                      <button
                        onClick={() => {
                          handleTabClick('settings');
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#1C1917] hover:bg-[#F3EFE6] flex items-center gap-2 transition"
                      >
                        <Settings className="w-3.5 h-3.5 text-[#064E3B]" />
                        <span>Account Settings</span>
                      </button>

                      <div className="border-t border-[#E8E2D8] pt-1 mt-1">
                        <button
                          onClick={() => {
                            logout();
                            setProfileDropdownOpen(false);
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 transition"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-[#57534E] hover:bg-[#F3EFE6]"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-[#E8E2D8] bg-[#FAF8F5] px-4 pt-3 pb-6 space-y-2"
          >
            <button
              onClick={() => handleTabClick('landing')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1C1917] hover:bg-[#F3EFE6]"
            >
              Overview
            </button>
            <button
              onClick={() => handleTabClick('search')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1C1917] hover:bg-[#F3EFE6] flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-[#064E3B]" /> Search Cases
            </button>
            {userRole === 'doctor' && (
              <>
                <button
                  onClick={() => handleTabClick('dashboard')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1C1917] hover:bg-[#F3EFE6] flex items-center gap-2"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#D97706]" /> Doctor Dashboard
                </button>
                <button
                  onClick={() => handleTabClick('upload')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#B45309] bg-[#D97706]/15 hover:bg-[#D97706]/25 border border-[#D97706]/30 flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4 text-[#D97706]" /> Upload New Case
                </button>
              </>
            )}
            <button
              onClick={() => handleTabClick('community')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1C1917] hover:bg-[#F3EFE6] flex items-center gap-2"
            >
              <Users className="w-4 h-4 text-[#064E3B]" /> Peer Network
            </button>
            {userRole === 'admin' && (
              <button
                onClick={() => handleTabClick('admin')}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-indigo-700 bg-indigo-50 flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" /> Admin Verification Panel
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

