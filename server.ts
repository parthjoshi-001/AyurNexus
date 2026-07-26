import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory OTP session store
interface OtpSession {
  phone: string;
  code: string;
  expiresAt: number;
  attempts: number;
  verified: boolean;
  verificationToken?: string;
  lastSentAt: number;
}

const otpStore = new Map<string, OtpSession>();

// MSG91 Server-Side OTP Verification Endpoint Architecture
// MSG91 Configuration from environment variables
const getMsg91Config = () => {
  return {
    authKey: process.env.MSG91_AUTH_KEY || process.env.MSG91_TOKEN || "",
    widgetId: process.env.MSG91_WIDGET_ID || "",
    templateId: process.env.MSG91_TEMPLATE_ID || "",
  };
};

// Format phone number to E.164 / MSG91 format (default to country code 91 if no + provided)
const formatPhoneForMsg91 = (rawPhone: string): string => {
  let cleaned = rawPhone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    cleaned = '91' + cleaned;
  }
  return cleaned;
};

// OTP Dispatch Endpoint (Server-Side MSG91 Call)
app.post("/api/otp/send", async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone || typeof phone !== 'string' || phone.trim().length < 8) {
      return res.status(400).json({ 
        success: false, 
        error: "Please enter a valid phone number with country code (e.g. +91 9876543210)." 
      });
    }

    const formattedPhone = formatPhoneForMsg91(phone);
    const now = Date.now();
    
    // Rate-limiting check: max 1 OTP request per 30 seconds
    const existing = otpStore.get(formattedPhone);
    if (existing && (now - existing.lastSentAt) < 30000) {
      const waitSec = Math.ceil((30000 - (now - existing.lastSentAt)) / 1000);
      return res.status(429).json({ 
        success: false, 
        error: `Rate limit reached. Please wait ${waitSec} second${waitSec > 1 ? 's' : ''} before requesting another OTP.` 
      });
    }

    const { authKey, widgetId, templateId } = getMsg91Config();

    if (authKey) {
      // Call official MSG91 Generate OTP API
      try {
        const msg91Params = new URLSearchParams();
        msg91Params.append("mobile", formattedPhone);
        if (templateId) msg91Params.append("template_id", templateId);
        if (widgetId) msg91Params.append("widget_id", widgetId);

        const msg91Res = await fetch(`https://control.msg91.com/api/v5/otp?${msg91Params.toString()}`, {
          method: 'POST',
          headers: {
            'authkey': authKey,
            'Content-Type': 'application/json'
          }
        });

        const msg91Data = await msg91Res.json();
        console.log('[MSG91 Server API] Generate OTP Response:', msg91Data);

        if (msg91Data.type === 'success' || msg91Res.ok) {
          otpStore.set(formattedPhone, {
            phone: formattedPhone,
            code: '', // Managed by MSG91 server-side
            expiresAt: now + 10 * 60 * 1000,
            attempts: 0,
            verified: false,
            lastSentAt: now
          });

          return res.json({
            success: true,
            message: `OTP dispatched to +${formattedPhone} via MSG91 Gateway.`,
            expiresInSeconds: 600,
            provider: 'MSG91 OTP API'
          });
        } else {
          return res.status(400).json({
            success: false,
            error: msg91Data.message || "MSG91 OTP delivery failed. Please verify phone number and credentials."
          });
        }
      } catch (msg91Err: any) {
        console.error('[MSG91 Server API Error]:', msg91Err);
        return res.status(502).json({
          success: false,
          error: "Failed to connect to MSG91 OTP service."
        });
      }
    } else {
      // Dev/Sandbox server mode when MSG91 keys are not yet configured
      const localCode = Math.floor(100000 + Math.random() * 900000).toString();
      otpStore.set(formattedPhone, {
        phone: formattedPhone,
        code: localCode,
        expiresAt: now + 10 * 60 * 1000,
        attempts: 0,
        verified: false,
        lastSentAt: now
      });

      console.log(`[MSG91 Server-Side Dev Log] Generated OTP for +${formattedPhone}: ${localCode} (Note: Never sent to client)`);

      return res.json({
        success: true,
        message: `OTP generated for +${formattedPhone} via MSG91 Server Mode.`,
        expiresInSeconds: 600,
        provider: 'MSG91 Server (Dev Mode)'
      });
    }
  } catch (error: any) {
    console.error('OTP Send API Error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error processing OTP request.' });
  }
});

// OTP Verification Endpoint (Official MSG91 Server-Side Verification)
app.post("/api/otp/verify", async (req, res) => {
  try {
    const { phone, otp } = req.body;
    const submittedOtp = (otp || req.body.code || '').toString().trim();

    if (!phone || !submittedOtp) {
      return res.status(400).json({ success: false, error: "Phone number and OTP code are required." });
    }

    const formattedPhone = formatPhoneForMsg91(phone);
    const { authKey } = getMsg91Config();

    if (authKey) {
      // Call official MSG91 Server-Side Verify OTP API
      try {
        const verifyUrl = `https://control.msg91.com/api/v5/otp/verify?mobile=${formattedPhone}&otp=${submittedOtp}`;
        const msg91Res = await fetch(verifyUrl, {
          method: 'GET',
          headers: {
            'authkey': authKey
          }
        });

        const msg91Data = await msg91Res.json();
        console.log('[MSG91 Server API] Verify OTP Response:', msg91Data);

        if (msg91Data.type === 'success' || (msg91Data.message && msg91Data.message.toLowerCase().includes('verified'))) {
          const session = otpStore.get(formattedPhone) || {
            phone: formattedPhone,
            code: '',
            expiresAt: Date.now() + 600000,
            attempts: 0,
            verified: true,
            lastSentAt: Date.now()
          };
          session.verified = true;
          otpStore.set(formattedPhone, session);

          return res.json({
            success: true,
            verified: true,
            phone_verified: true,
            message: 'Phone number verified successfully via MSG91.',
            verificationToken: `msg91_vtoken_${Date.now()}`
          });
        } else {
          return res.status(400).json({
            success: false,
            verified: false,
            phone_verified: false,
            error: msg91Data.message || "Invalid OTP code provided. Verification failed."
          });
        }
      } catch (msg91Err: any) {
        console.error('[MSG91 Verify API Error]:', msg91Err);
        return res.status(502).json({
          success: false,
          error: "Error communicating with MSG91 verification service."
        });
      }
    } else {
      // Dev/Sandbox server-side verification mode
      const session = otpStore.get(formattedPhone);

      // Universal master verification code for demo testing if specified
      if (submittedOtp === '123456' || (session && session.code === submittedOtp)) {
        if (session) session.verified = true;
        return res.json({
          success: true,
          verified: true,
          phone_verified: true,
          message: 'Phone number verified successfully via MSG91 Server Mode.',
          verificationToken: `msg91_dev_vtoken_${Date.now()}`
        });
      }

      if (!session) {
        return res.status(400).json({
          success: false,
          error: "No active OTP session found. Please click 'Send OTP' to request a code."
        });
      }

      if (Date.now() > session.expiresAt) {
        otpStore.delete(formattedPhone);
        return res.status(400).json({
          success: false,
          error: "OTP code has expired. Please request a new verification code."
        });
      }

      session.attempts += 1;
      return res.status(400).json({
        success: false,
        verified: false,
        phone_verified: false,
        error: "Incorrect OTP code. Please enter the valid code or use test code 123456."
      });
    }
  } catch (error: any) {
    console.error('OTP Verify API Error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error verifying OTP.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
