/**
 * Enterprise Admin Authentication & Custom Claims Management
 */

import { verifyTotpCode } from './totp';

export const DEFAULT_OWNER_EMAIL = 'owner@ayurnexus.org';
export const ADMIN_SESSION_INACTIVITY_MS = 2 * 60 * 60 * 1000; // 2 Hours
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 Minutes

export interface SuperAdminClaim {
  role: 'super_admin';
  email: string;
  mfaVerified: boolean;
  issuedAt: number;
  lastActiveAt: number;
  expiresAt: number;
  claimSignature: string;
}

export interface RateLimitState {
  failedAttempts: number;
  lockoutUntil: number | null;
  lastAttemptAt: number | null;
}

// In-memory rate limiting store for admin gate
const rateLimitMap = new Map<string, RateLimitState>();

export function getRateLimitStatus(ipOrKey: string = 'global_owner'): {
  isLocked: boolean;
  remainingAttempts: number;
  lockoutTimeRemainingSec: number;
} {
  const now = Date.now();
  const state = rateLimitMap.get(ipOrKey) || { failedAttempts: 0, lockoutUntil: null, lastAttemptAt: null };

  if (state.lockoutUntil && now < state.lockoutUntil) {
    const remainingSec = Math.ceil((state.lockoutUntil - now) / 1000);
    return {
      isLocked: true,
      remainingAttempts: 0,
      lockoutTimeRemainingSec: remainingSec,
    };
  }

  // Reset lockout if window expired
  if (state.lockoutUntil && now >= state.lockoutUntil) {
    rateLimitMap.set(ipOrKey, { failedAttempts: 0, lockoutUntil: null, lastAttemptAt: now });
    return { isLocked: false, remainingAttempts: MAX_LOGIN_ATTEMPTS, lockoutTimeRemainingSec: 0 };
  }

  const remaining = Math.max(0, MAX_LOGIN_ATTEMPTS - state.failedAttempts);
  return {
    isLocked: false,
    remainingAttempts: remaining,
    lockoutTimeRemainingSec: 0,
  };
}

export function recordFailedAttempt(ipOrKey: string = 'global_owner'): RateLimitState {
  const now = Date.now();
  const current = rateLimitMap.get(ipOrKey) || { failedAttempts: 0, lockoutUntil: null, lastAttemptAt: null };
  const updatedAttempts = current.failedAttempts + 1;

  let lockoutUntil = current.lockoutUntil;
  if (updatedAttempts >= MAX_LOGIN_ATTEMPTS) {
    lockoutUntil = now + LOCKOUT_DURATION_MS;
  }

  const newState: RateLimitState = {
    failedAttempts: updatedAttempts,
    lockoutUntil,
    lastAttemptAt: now,
  };

  rateLimitMap.set(ipOrKey, newState);
  return newState;
}

export function resetFailedAttempts(ipOrKey: string = 'global_owner'): void {
  rateLimitMap.delete(ipOrKey);
}

// Simple deterministic signature helper for client-side claim validation
function generateClaimSignature(email: string, issuedAt: number): string {
  const secret = 'AYURNEXUS_SUPER_ADMIN_SECRET_KEY_2026';
  let hash = 0;
  const str = `${email}:${issuedAt}:${secret}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return 'sig_sa_' + Math.abs(hash).toString(36);
}

// Issue a Super Admin Custom Claim Token
export function createSuperAdminClaimToken(email: string): SuperAdminClaim {
  const normalizedEmail = email.toLowerCase().trim();
  const now = Date.now();
  const issuedAt = now;
  const expiresAt = now + ADMIN_SESSION_INACTIVITY_MS;

  const claim: SuperAdminClaim = {
    role: 'super_admin',
    email: normalizedEmail,
    mfaVerified: true,
    issuedAt,
    lastActiveAt: now,
    expiresAt,
    claimSignature: generateClaimSignature(normalizedEmail, issuedAt),
  };

  return claim;
}

// Verify a Super Admin Custom Claim Token
export function verifySuperAdminClaimToken(claim: SuperAdminClaim | null): {
  isValid: boolean;
  error?: string;
} {
  if (!claim) {
    return { isValid: false, error: 'Missing super_admin claim token.' };
  }

  if (claim.role !== 'super_admin') {
    return { isValid: false, error: 'Forbidden: Missing role: super_admin claim.' };
  }

  if (!claim.mfaVerified) {
    return { isValid: false, error: 'Forbidden: MFA verification required for super_admin access.' };
  }

  const now = Date.now();

  // Check 2-hour inactivity expiration
  if (now - claim.lastActiveAt > ADMIN_SESSION_INACTIVITY_MS) {
    return { isValid: false, error: 'Session expired due to 2 hours of inactivity. Please re-authenticate.' };
  }

  if (now > claim.expiresAt) {
    return { isValid: false, error: 'Admin session token expired. Please re-authenticate.' };
  }

  // Validate claim signature
  const expectedSignature = generateClaimSignature(claim.email, claim.issuedAt);
  if (claim.claimSignature !== expectedSignature) {
    return { isValid: false, error: 'Forbidden: Invalid custom claim signature.' };
  }

  return { isValid: true };
}

// Session Storage Management (No "Remember Me" allowed for super_admin)
const ADMIN_CLAIM_STORAGE_KEY = 'ayurnexus_super_admin_claim';

export function saveAdminSession(claim: SuperAdminClaim): void {
  // Always use sessionStorage (never localStorage) to enforce non-persistent sessions
  if (typeof window !== 'undefined') {
    sessionStorage.setItem(ADMIN_CLAIM_STORAGE_KEY, JSON.stringify(claim));
    localStorage.removeItem(ADMIN_CLAIM_STORAGE_KEY); // Explicitly remove any legacy localStorage
  }
}

export function getStoredAdminSession(): SuperAdminClaim | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(ADMIN_CLAIM_STORAGE_KEY);
    if (!raw) return null;
    const claim = JSON.parse(raw) as SuperAdminClaim;
    const verification = verifySuperAdminClaimToken(claim);
    if (!verification.isValid) {
      clearAdminSession();
      return null;
    }
    return claim;
  } catch {
    clearAdminSession();
    return null;
  }
}

export function touchAdminSession(): SuperAdminClaim | null {
  const current = getStoredAdminSession();
  if (!current) return null;

  const now = Date.now();
  const updated: SuperAdminClaim = {
    ...current,
    lastActiveAt: now,
    expiresAt: now + ADMIN_SESSION_INACTIVITY_MS,
  };

  saveAdminSession(updated);
  return updated;
}

export function clearAdminSession(): void {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(ADMIN_CLAIM_STORAGE_KEY);
    localStorage.removeItem(ADMIN_CLAIM_STORAGE_KEY);
  }
}
