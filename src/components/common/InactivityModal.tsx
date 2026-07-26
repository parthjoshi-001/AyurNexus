import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldAlert, Clock, RefreshCw, LogOut } from 'lucide-react';

export const InactivityModal: React.FC = () => {
  const { userRole, logout, securityConfig, addAuditLog } = useApp();
  const [showWarning, setShowWarning] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(60);

  const timeoutMs = (securityConfig?.sessionTimeoutMinutes || 15) * 60 * 1000;

  useEffect(() => {
    if (userRole === 'guest') {
      setShowWarning(false);
      return;
    }

    let activityTimer: ReturnType<typeof setTimeout>;
    let warningInterval: ReturnType<typeof setInterval>;

    const resetTimer = () => {
      if (showWarning) return; // Don't reset if already showing countdown warning
      clearTimeout(activityTimer);
      activityTimer = setTimeout(() => {
        setShowWarning(true);
        setCountdownSeconds(60);
      }, timeoutMs - 60000); // Trigger warning 60 seconds before full timeout
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach(evt => window.addEventListener(evt, resetTimer));

    resetTimer();

    return () => {
      clearTimeout(activityTimer);
      clearInterval(warningInterval);
      events.forEach(evt => window.removeEventListener(evt, resetTimer));
    };
  }, [userRole, timeoutMs, showWarning]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (showWarning) {
      interval = setInterval(() => {
        setCountdownSeconds(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setShowWarning(false);
            addAuditLog('SESSION_TIMEOUT_AUTO_LOGOUT', 'SECURITY', 'WARN', 'User automatically logged out due to 15-minute inactivity threshold.');
            logout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showWarning, logout, addAuditLog]);

  if (!showWarning || userRole === 'guest') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/70 backdrop-blur-md p-4 animate-in fade-in">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-amber-200 text-slate-800">
        <div className="flex items-center gap-3 text-amber-700 mb-4">
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
            <Clock className="w-6 h-6 text-amber-600 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold font-serif text-slate-900">Session Security Timeout</h3>
            <p className="text-xs text-slate-500">Inactivity detected on secure practitioner portal</p>
          </div>
        </div>

        <p className="text-sm text-slate-600 mb-4 leading-relaxed">
          To safeguard patient confidentiality and clinical records, your AyurNexus session will automatically lock in:
        </p>

        <div className="flex items-center justify-center p-4 bg-amber-50/70 rounded-xl border border-amber-200/80 mb-6">
          <span className="text-3xl font-extrabold font-mono text-amber-800">{countdownSeconds}</span>
          <span className="ml-2 text-sm font-medium text-amber-700">seconds</span>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              setShowWarning(false);
              setCountdownSeconds(60);
            }}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-semibold transition-all shadow-md hover:shadow-lg"
          >
            <RefreshCw className="w-4 h-4" />
            Keep Me Logged In
          </button>
          <button
            onClick={() => {
              setShowWarning(false);
              logout();
            }}
            className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout Now
          </button>
        </div>
      </div>
    </div>
  );
};
