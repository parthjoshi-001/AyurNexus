/**
 * RFC 6238 Time-Based One-Time Password (TOTP) Utility
 * Supports TOTP generation, secret key creation, QR Code URL generation, and verification.
 */

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

// Decode Base32 string to Uint8Array
export function base32ToBytes(base32: string): Uint8Array {
  const clean = base32.toUpperCase().replace(/[^A-Z2-7]/g, '');
  const bytes: number[] = [];
  let buffer = 0;
  let bitsLeft = 0;

  for (let i = 0; i < clean.length; i++) {
    const val = BASE32_ALPHABET.indexOf(clean[i]);
    if (val === -1) continue;
    buffer = (buffer << 5) | val;
    bitsLeft += 5;

    if (bitsLeft >= 8) {
      bytes.push((buffer >> (bitsLeft - 8)) & 0xff);
      bitsLeft -= 8;
    }
  }

  return new Uint8Array(bytes);
}

// Generate a random 16-character Base32 secret for TOTP
export function generateTotpSecret(): { secret: string; otpauthUrl: string } {
  let secret = '';
  for (let i = 0; i < 16; i++) {
    secret += BASE32_ALPHABET[Math.floor(Math.random() * 32)];
  }
  const issuer = encodeURIComponent('AyurNexus');
  const account = encodeURIComponent('owner@ayurnexus.org');
  const otpauthUrl = `otpauth://totp/${issuer}:${account}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
  return { secret, otpauthUrl };
}

// HMAC-SHA1 implementation supporting both Node.js Buffer/crypto and Web Crypto / fallback
export async function calculateHmacSha1(keyBytes: Uint8Array, messageBytes: Uint8Array): Promise<Uint8Array> {
  // Check if running in Node.js environment with crypto module
  if (typeof process !== 'undefined' && process.versions && process.versions.node) {
    try {
      const crypto = await import('crypto');
      const hmac = crypto.createHmac('sha1', Buffer.from(keyBytes));
      hmac.update(Buffer.from(messageBytes));
      return new Uint8Array(hmac.digest());
    } catch {
      // Fallback to Web Crypto if Node crypto import fails
    }
  }

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'HMAC', hash: 'SHA-1' },
      false,
      ['sign']
    );
    const signature = await crypto.subtle.sign('HMAC', cryptoKey, messageBytes);
    return new Uint8Array(signature);
  }

  throw new Error('No cryptographic subtle API available');
}

// Generate 6-digit TOTP code for a specific 30-second time step counter
export async function generateTotpForStep(secret: string, timeStep: number): Promise<string> {
  const keyBytes = base32ToBytes(secret);
  
  // Convert 64-bit integer (timeStep) to 8-byte big-endian Uint8Array
  const msgBytes = new Uint8Array(8);
  let temp = timeStep;
  for (let i = 7; i >= 0; i--) {
    msgBytes[i] = temp & 0xff;
    temp = Math.floor(temp / 256);
  }

  const hmac = await calculateHmacSha1(keyBytes, msgBytes);
  const offset = hmac[hmac.length - 1] & 0x0f;

  const binaryCode =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const otp = (binaryCode % 1000000).toString().padStart(6, '0');
  return otp;
}

// Verify dynamic TOTP 6-digit code with clock skew tolerance (+/- 1 time step = 30 seconds window)
export async function verifyTotpCode(secret: string, userCode: string, windowSteps = 1): Promise<boolean> {
  const cleanCode = (userCode || '').trim();
  if (!cleanCode || cleanCode.length !== 6 || !/^\d{6}$/.test(cleanCode)) {
    return false;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const currentStep = Math.floor(nowSeconds / 30);

  for (let i = -windowSteps; i <= windowSteps; i++) {
    try {
      const generated = await generateTotpForStep(secret, currentStep + i);
      if (generated === cleanCode) {
        return true;
      }
    } catch {
      // Continue checking
    }
  }

  return false;
}
