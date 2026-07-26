import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Mail, 
  Smartphone, 
  Save, 
  Send, 
  CheckCircle2, 
  KeyRound, 
  Sparkles,
  Server
} from 'lucide-react';

export const EmailOtpModule: React.FC = () => {
  const { addAuditLog } = useApp();

  const [otpGateway, setOtpGateway] = useState('MSG91_INDIA_SMS');
  const [testMobileNumber, setTestMobileNumber] = useState('+91 98765 43210');
  const [testStatus, setTestStatus] = useState('');

  const [welcomeTemplate, setWelcomeTemplate] = useState('Dear Dr. {DOCTOR_NAME},\n\nWelcome to AyurNexus! Your medical registration has been received and queued for state council license verification.');
  const [approvedTemplate, setApprovedTemplate] = useState('Dear Dr. {DOCTOR_NAME},\n\nCongratulations! Your degree and license ({REG_NO}) have been verified by the AyurNexus Auditor Board. Case publishing rights are active.');

  const handleTestSms = (e: React.FormEvent) => {
    e.preventDefault();
    setTestStatus('Dispatching test SMS OTP via ' + otpGateway + '...');
    setTimeout(() => {
      setTestStatus('✅ Test OTP (Code: 849201) delivered successfully to ' + testMobileNumber);
      addAuditLog('TEST_SMS_OTP_DISPATCHED', 'SECURITY', 'INFO', `Test SMS OTP sent to ${testMobileNumber}`);
    }, 1000);
  };

  const handleSaveTemplates = (e: React.FormEvent) => {
    e.preventDefault();
    addAuditLog('EMAIL_TEMPLATES_UPDATED', 'SYSTEM', 'INFO', 'Transactional email notification templates updated.');
    alert('Email & Gateway configurations saved successfully!');
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <Mail className="w-5 h-5 text-indigo-700" />
            SMS OTP Gateway & Email Notification Templates
          </h2>
          <p className="text-xs text-slate-500">
            Configure mobile SMS OTP routing gateways, verify SMS delivery, and customize transactional doctor email notifications.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* SMS Gateway Config */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-slate-900 text-base flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-800" /> Mobile SMS OTP Gateway Route
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Active Gateway Provider</label>
              <select
                value={otpGateway}
                onChange={(e) => setOtpGateway(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono outline-none focus:border-emerald-700"
              >
                <option value="MSG91_INDIA_SMS">MSG91 India Medical Gateway (DLT Registered)</option>
                <option value="TWILIO_GLOBAL">Twilio Global SMS OTP API</option>
                <option value="FIREBASE_PHONE_AUTH">Firebase Phone Authentication Service</option>
              </select>
            </div>

            <form onSubmit={handleTestSms} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-800 block">Dispatch Test SMS OTP</span>
              <div className="flex gap-2">
                <input
                  type="tel"
                  value={testMobileNumber}
                  onChange={(e) => setTestMobileNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs font-mono outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-emerald-800 text-white text-xs font-bold rounded-xl shrink-0"
                >
                  Send Test OTP
                </button>
              </div>

              {testStatus && (
                <div className="p-2.5 bg-emerald-50 text-emerald-800 text-xs rounded-xl font-mono border border-emerald-200">
                  {testStatus}
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Email Templates */}
        <form onSubmit={handleSaveTemplates} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-slate-900 text-base flex items-center gap-2">
            <Mail className="w-4 h-4 text-indigo-700" /> Transactional Email Templates
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Welcome Registration Email</label>
            <textarea
              value={welcomeTemplate}
              onChange={(e) => setWelcomeTemplate(e.target.value)}
              rows={3}
              className="w-full p-2.5 border border-slate-200 rounded-xl text-xs outline-none focus:border-indigo-700 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">License Approved Notification Email</label>
            <textarea
              value={approvedTemplate}
              onChange={(e) => setApprovedTemplate(e.target.value)}
              rows={3}
              className="w-full p-2.5 border border-slate-200 rounded-xl text-xs outline-none focus:border-indigo-700 font-mono"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-indigo-800 hover:bg-indigo-900 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Save Templates
          </button>
        </form>

      </div>

    </div>
  );
};
