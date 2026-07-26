import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { LandingPage } from './components/landing/LandingPage';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterDoctorForm } from './components/auth/RegisterDoctorForm';
import { DoctorDashboard } from './components/dashboard/DoctorDashboard';
import { UploadCaseMultiStep } from './components/cases/UploadCaseMultiStep';
import { CaseSearchAndDirectory } from './components/cases/CaseSearchAndDirectory';
import { CaseDetailView } from './components/cases/CaseDetailView';
import { DoctorProfileView } from './components/profile/DoctorProfileView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CommunityPage } from './components/community/CommunityPage';
import { SettingsPage } from './components/settings/SettingsPage';
import { InactivityModal } from './components/common/InactivityModal';
import { AnnouncementBanner } from './components/common/AnnouncementBanner';
import { InitialSplashScreen } from './components/common/InitialSplashScreen';
import { InteractiveBackgroundCanvas } from './components/common/InteractiveBackgroundCanvas';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert } from 'lucide-react';

const MainContent: React.FC = () => {
  const { activeTab, setActiveTab, userRole } = useApp();

  useEffect(() => {
    const path = window.location.pathname.toLowerCase();
    if (path === '/owner' || path === '/admin' || path === '/dashboard/owner') {
      if (userRole === 'admin') {
        setActiveTab('admin');
      } else {
        setActiveTab('403');
      }
    }
  }, [userRole]);

  return (
    <main className="min-h-screen bg-[#FAF8F5] dark:bg-[#090D16] transition-colors duration-300 relative z-10">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12, scale: 0.995 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.995 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          {activeTab === 'landing' && <LandingPage />}
          {activeTab === 'login' && <LoginForm />}
          {activeTab === 'register' && <RegisterDoctorForm />}
          {activeTab === 'dashboard' && <DoctorDashboard />}
          {activeTab === 'upload' && <UploadCaseMultiStep />}
          {activeTab === 'search' && <CaseSearchAndDirectory />}
          {activeTab === 'case-detail' && <CaseDetailView />}
          {activeTab === 'doctor-profile' && <DoctorProfileView />}
          {(activeTab === 'admin' || activeTab === '403') && (
            userRole === 'admin' ? (
              <AdminDashboard />
            ) : (
              <div className="min-h-[70vh] flex items-center justify-center p-6 text-center">
                <div className="max-w-md bg-white dark:bg-[#0F172A] p-8 rounded-3xl border border-red-200 dark:border-red-900/50 shadow-2xl space-y-4">
                  <div className="w-14 h-14 bg-red-100 dark:bg-red-950/60 rounded-2xl flex items-center justify-center mx-auto text-red-600 dark:text-red-400">
                    <ShieldAlert className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-bold font-serif text-slate-900 dark:text-slate-100">403 Access Denied</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    You do not have administrative permissions to view the Enterprise Owner Dashboard.
                  </p>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className="px-6 py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-bold hover:bg-[#047857] transition shadow-md"
                  >
                    Return to Doctor Dashboard
                  </button>
                </div>
              </div>
            )
          )}
          {activeTab === 'community' && <CommunityPage />}
          {activeTab === 'settings' && <SettingsPage />}
        </motion.div>
      </AnimatePresence>
    </main>
  );
};

const AppShell: React.FC = () => {
  const { isInitialLoading, finishInitialLoading } = useApp();

  return (
    <div className="flex flex-col min-h-screen text-[#1C1917] font-sans selection:bg-[#D4AF37]/30 bg-[#FAF8F5] relative">
      {isInitialLoading && (
        <InitialSplashScreen onComplete={finishInitialLoading} />
      )}
      <InteractiveBackgroundCanvas />
      <AnnouncementBanner />
      <Navbar />
      <div className="flex-1 relative z-10">
        <MainContent />
      </div>
      <Footer />
      <InactivityModal />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;

