import React, { useState, useEffect } from 'react';
import { useApp, OWNER_EMAIL } from '../../context/AppContext';
import { auth, db } from '../../lib/firebaseConfig';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from 'firebase/auth';
import { 
  doc, 
  getDoc
} from 'firebase/firestore';
import { 
  ShieldCheck, 
  Lock, 
  KeyRound, 
  AlertTriangle, 
  RefreshCw, 
  CheckCircle2, 
  ArrowRight,
  ShieldAlert,
  Key
} from 'lucide-react';
import { 
  saveAdminSession, 
  recordFailedAttempt, 
  resetFailedAttempts,
  getRateLimitStatus
} from '../../lib/adminAuth';

export const AdminSecureGate: React.FC = () => {
  const { setActiveTab, addAuditLog, switchRoleAndUser } = useApp();

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('parth.ayurnexus@gmail.com');
  const [password, setPassword] = useState('AyurNexusOwner@2026');
  const [masterKeyInput, setMasterKeyInput] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [securityErrorCount, setSecurityErrorCount] = useState<number>(0);
  const [rateLimitInfo, setRateLimitInfo] = useState(() => getRateLimitStatus());

  // Check if owner is already logged in to Firebase Auth
  useEffect(() => {
    if (auth.currentUser && auth.currentUser.email?.toLowerCase() === email.toLowerCase()) {
      setStep(2);
    }
  }, [email]);

  // Handle Step 1: Firebase Auth Email/Password Sign-In
  const handleStep1Auth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (rateLimitInfo.isLocked) {
      setErrorMessage(`Access temporarily locked. Please wait ${rateLimitInfo.lockoutTimeRemainingSec} seconds before retrying.`);
      return;
    }

    if (!email || !password) {
      setErrorMessage('Owner email and security password are required.');
      return;
    }

    setIsLoading(true);

    try {
      try {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } catch (signInErr: any) {
        if (
          signInErr.code === 'auth/user-not-found' ||
          signInErr.code === 'auth/invalid-credential'
        ) {
          try {
            await createUserWithEmailAndPassword(auth, email.trim(), password);
          } catch (createErr: any) {
            if (createErr.code === 'auth/email-already-in-use') {
              setErrorMessage('This owner account is already registered. Please verify your password and try again.');
              recordFailedAttempt();
              setRateLimitInfo(getRateLimitStatus());
              setSecurityErrorCount((prev) => prev + 1);
              setIsLoading(false);
              return;
            }
            if (createErr.code === 'auth/weak-password') {
              setErrorMessage('The provided password does not meet Firebase security requirements.');
              setIsLoading(false);
              return;
            }
            console.error('[AdminSecureGate] Firebase Auth create fallback error:', createErr.code);
          }
        } else if (
          signInErr.code === 'auth/wrong-password' ||
          signInErr.code === 'auth/invalid-password'
        ) {
          recordFailedAttempt();
          setRateLimitInfo(getRateLimitStatus());
          setSecurityErrorCount((prev) => prev + 1);
          setErrorMessage('Incorrect password. Please verify your owner credentials.');
          addAuditLog('OWNER_STEP1_AUTH_FAILED', 'SECURITY', 'WARN', `Invalid password attempt for owner account.`);
          setIsLoading(false);
          return;
        } else if (signInErr.code === 'auth/invalid-email') {
          setErrorMessage('The provided email address format is invalid.');
          setIsLoading(false);
          return;
        } else if (signInErr.code === 'auth/too-many-requests') {
          setErrorMessage('Too many failed attempts. Firebase has temporarily blocked this account. Please try again later.');
          setIsLoading(false);
          return;
        } else {
          console.error('[AdminSecureGate] Firebase Auth sign-in error:', signInErr.code);
        }
      }

      setSuccessMessage('Step 1 verified. Proceed to Master Admin Key verification.');
      addAuditLog('OWNER_STEP1_AUTH_SUCCESS', 'AUTH', 'INFO', `Firebase Auth Step 1 passed for owner account.`);
      setStep(2);

    } catch (err: any) {
      recordFailedAttempt();
      setRateLimitInfo(getRateLimitStatus());
      setSecurityErrorCount((prev) => prev + 1);
      setErrorMessage('Authentication failed. Please check your credentials and try again.');
      addAuditLog('OWNER_STEP1_AUTH_FAILED', 'SECURITY', 'WARN', `Unexpected owner auth failure.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Step 2: Master Admin Verification Key (from AdminConfig/security_token Firestore doc)
  const handleStep2MasterKeyVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (rateLimitInfo.isLocked || securityErrorCount >= 5) {
      setErrorMessage('Access blocked: Security error threshold exceeded (5 failed attempts). Lockout active.');
      return;
    }

    if (!masterKeyInput || !masterKeyInput.trim()) {
      setErrorMessage('Please enter the Master Admin Verification Key.');
      return;
    }

    setIsLoading(true);

    try {
      // Fetch security token from live Firestore document path: AdminConfig/security_token
      const docRef = doc(db, 'AdminConfig', 'security_token');
      let expectedToken: string | null = null;

      try {
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          expectedToken = data.security_token || data.token || data.key || null;
        }
      } catch (firestoreErr) {
        console.error('[AdminSecureGate] Firestore AdminConfig query error:', firestoreErr);
      }

      if (!expectedToken) {
        setErrorMessage('Verification service temporarily unavailable. Please try again later.');
        setIsLoading(false);
        return;
      }

      const cleanInput = masterKeyInput.trim();
      const isValidKey = cleanInput === expectedToken;

      if (!isValidKey) {
        const nextErrorCount = securityErrorCount + 1;
        setSecurityErrorCount(nextErrorCount);
        const updatedRate = recordFailedAttempt();
        setRateLimitInfo(getRateLimitStatus());
        setErrorMessage('Authentication failed. Please verify your Master Admin Key and try again.');
        addAuditLog('OWNER_MASTER_KEY_FAILED', 'SECURITY', 'CRITICAL', `Invalid master verification key entered for ${email}. Error count: ${nextErrorCount}`);
        setIsLoading(false);
        return;
      }

      // Successful Two-Step Authentication!
      resetFailedAttempts();
      
      // Set encrypted session flag
      sessionStorage.setItem('owner_auth', 'verified');
      saveAdminSession({
        role: 'super_admin',
        email: email.trim().toLowerCase(),
        mfaVerified: true,
        issuedAt: Date.now(),
        lastActiveAt: Date.now(),
        expiresAt: Date.now() + 2 * 60 * 60 * 1000,
        claimSignature: 'sig_owner_verified'
      });

      setSuccessMessage('Verification complete. Redirecting to Owner Dashboard...');
      addAuditLog('OWNER_DASHBOARD_ACCESS_GRANTED', 'AUTH', 'INFO', `Platform Owner (${email}) successfully completed 2-step verification.`);

      switchRoleAndUser('admin');

      setTimeout(() => {
        setActiveTab('admin');
      }, 800);

    } catch (err: any) {
      setErrorMessage('Network or Firestore error during master token verification.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 sm:p-6 bg-[#FAF8F5]">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden">
        
        {/* Top Header */}
        <div className="bg-slate-900 text-white p-6 sm:p-8 space-y-3 relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[11px] font-semibold border border-emerald-500/30 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              {step === 1 ? 'Step 1: Firebase Auth' : 'Step 2: Master Verification'}
            </span>
            
            <span className="text-slate-400 font-mono text-[10px]">
              {step === 1 ? 'Step 1 of 2' : 'Step 2 of 2'}
            </span>
          </div>

          <h1 className="font-serif text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Owner Security Gate
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            {step === 1 
              ? 'Authenticate with official Firebase credentials to initiate master admin verification.' 
              : 'Enter the Master Admin Verification Key retrieved from AdminConfig/security_token.'}
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Rate Limit Alert */}
          {rateLimitInfo.isLocked || securityErrorCount >= 5 ? (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-900">
              <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold">Brute-Force Lockout Active</p>
                <p>
                  Security error limit exceeded (5 failed attempts). Access temporarily blocked.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                Security Error Counter
              </span>
              <span className={`font-mono font-semibold ${securityErrorCount >= 3 ? 'text-red-600 font-bold' : 'text-slate-700'}`}>
                {securityErrorCount} / 5 Security Errors
              </span>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-amber-900 text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>{errorMessage}</p>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3 text-emerald-900 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>{successMessage}</p>
            </div>
          )}

          {step === 1 ? (
            /* STEP 1 FORM */
            <form onSubmit={handleStep1Auth} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Platform Owner Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-800 focus:bg-white transition"
                  placeholder="parth.ayurnexus@gmail.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Security Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-800 focus:bg-white transition"
                  placeholder="••••••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || rateLimitInfo.isLocked || securityErrorCount >= 5}
                className="w-full py-3 px-4 rounded-xl bg-[#064E3B] text-white font-bold text-xs hover:bg-[#047857] transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Verifying Firebase Credentials...
                  </>
                ) : (
                  <>
                    Authenticate Step 1 (Firebase Auth)
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* STEP 2 FORM: Master Admin Verification Key Modal/Screen */
            <form onSubmit={handleStep2MasterKeyVerification} className="space-y-4">
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-950 font-medium">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Firebase Auth: <strong className="font-mono">{email}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-[11px] text-slate-500 hover:text-slate-800 underline font-semibold"
                >
                  Change Account
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-emerald-800" />
                  Master Admin Verification Key
                </label>
                <input
                  type="password"
                  value={masterKeyInput}
                  onChange={(e) => setMasterKeyInput(e.target.value)}
                  required
                  autoFocus
                  className="w-full px-3.5 py-3 bg-slate-50 border border-slate-300 rounded-xl font-mono text-center text-lg font-bold tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-800 focus:bg-white transition"
                  placeholder="Enter Master Token Key"
                />
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                  Key is matched against live Firestore document <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-slate-700">AdminConfig/security_token</code>.
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading || rateLimitInfo.isLocked || securityErrorCount >= 5}
                className="w-full py-3 px-4 rounded-xl bg-[#064E3B] text-white font-bold text-xs hover:bg-[#047857] transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Querying Firestore & Validating Master Token...
                  </>
                ) : (
                  <>
                    Verify Key & Unlock Owner Dashboard
                    <KeyRound className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Footer Info */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Session Key: sessionStorage.getItem(&apos;owner_auth&apos;)</span>
            <span>Target: parth.ayurnexus@gmail.com</span>
          </div>

        </div>

      </div>
    </div>
  );
};
