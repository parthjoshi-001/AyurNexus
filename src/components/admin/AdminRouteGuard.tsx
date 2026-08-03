import React, { useEffect, useState } from 'react';
import { useApp, OWNER_EMAIL } from '../../context/AppContext';
import { auth } from '../../lib/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { ShieldAlert, ArrowRight, Lock } from 'lucide-react';

interface AdminRouteGuardProps {
  children: React.ReactNode;
}

export const AdminRouteGuard: React.FC<AdminRouteGuardProps> = ({ children }) => {
  const { setActiveTab, addAuditLog } = useApp();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [firebaseUser, setFirebaseUser] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isAuthLoading) {
      return; // Wait for Firebase Auth to resolve
    }

    const targetOwnerEmail = 'parth.ayurnexus@gmail.com';
    const altOwnerEmail = OWNER_EMAIL.toLowerCase();
    const ownerSessionFlag = sessionStorage.getItem('owner_auth');

    if (ownerSessionFlag !== 'verified') {
      handleAccessDenied('Owner session token missing or invalid. Complete Owner Security Gate verification.');
      return;
    }

    if (!firebaseUser || !firebaseUser.email) {
      handleAccessDenied('Firebase Auth session missing or invalid. Please login again.');
      return;
    }

    const userEmail = firebaseUser.email.toLowerCase();
    if (userEmail !== targetOwnerEmail && userEmail !== altOwnerEmail) {
      handleAccessDenied('Authenticated account does not have platform owner privileges.');
      return;
    }

    // All checks verified!
    setIsAuthorized(true);
  }, [isAuthLoading, firebaseUser, OWNER_EMAIL]);

  const handleAccessDenied = (reason: string) => {
    setIsAuthorized(false);
    setAuthError(reason);

    // Wipe local storage & session storage immediately on failure
    localStorage.clear();
    sessionStorage.clear();

    addAuditLog('UNAUTHORIZED_ADMIN_ACCESS_BLOCKED', 'SECURITY', 'CRITICAL', `Access blocked: ${reason}. Wiped local/session storage.`);

    // Redirect to public homepage
    setTimeout(() => {
      setActiveTab('landing');
    }, 1200);
  };

  if (isAuthorized === null) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 text-center">
        <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-lg space-y-3">
          <div className="w-8 h-8 border-3 border-emerald-800 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-700">Verifying Firebase Auth & Owner Security Token...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6 text-center bg-[#FAF8F5]">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-red-200 shadow-2xl space-y-5">
          <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto text-red-600">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold font-serif text-slate-900">403 Access Denied</h2>
            <p className="text-xs text-red-700 font-semibold">Owner Verification Failed</p>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Storage wiped for security compliance. Redirecting to public homepage...
          </p>

          <div className="pt-2 flex flex-col gap-2.5">
            <button
              onClick={() => {
                localStorage.clear();
                sessionStorage.clear();
                setActiveTab('admin-secure-gate');
              }}
              className="w-full py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-bold hover:bg-[#047857] transition shadow-md flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              Owner Security Gate
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                localStorage.clear();
                sessionStorage.clear();
                setActiveTab('landing');
              }}
              className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition"
            >
              Return to Homepage
            </button>
          </div>

        </div>
      </div>
    );
  }

  return <>{children}</>;
};
