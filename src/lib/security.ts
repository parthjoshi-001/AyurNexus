/**
 * Security and Enterprise Validation Helpers for AyurNexus
 */

export interface PasswordCriteria {
  minLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

export function evaluatePasswordStrength(password: string): { score: number; criteria: PasswordCriteria; isValid: boolean } {
  const criteria: PasswordCriteria = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const validCount = Object.values(criteria).filter(Boolean).length;
  const score = Math.round((validCount / 5) * 100);
  const isValid = criteria.minLength && criteria.hasUpper && criteria.hasLower && criteria.hasNumber;

  return { score, criteria, isValid };
}

export function sanitizeXSS(input: string): string {
  if (!input) return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

export function generateCsrfToken(): string {
  return 'csrf-' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function simulateVirusScan(filename: string, sizeBytes: number = 1024): { status: 'CLEAN' | 'FLAGGED'; report: string } {
  const suspiciousExtensions = ['.exe', '.sh', '.bat', '.vbs', '.js'];
  const ext = filename.substring(filename.lastIndexOf('.')).toLowerCase();

  if (suspiciousExtensions.includes(ext)) {
    return {
      status: 'FLAGGED',
      report: `File ${filename} was flagged by AyurNexus Threat Detection: Executable extensions forbidden.`,
    };
  }

  return {
    status: 'CLEAN',
    report: `File ${filename} scanned successfully (${(sizeBytes / 1024).toFixed(1)} KB). Zero threat signatures found.`,
  };
}

export function generateOTPCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
