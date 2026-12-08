import crypto from 'node:crypto';
import { getEnv } from '../config/env.js';

const TOKEN_SEAL_PREFIX = 'v1.';
const HKDF_CONTEXT = 'aesthetic-letters:public-share-token-seal:v1';

/**
 * Generates an unpredictable 256-bit cryptographically secure bearer token (43 URL-safe chars).
 */
export function generateShareToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

/**
 * Computes the lowercase 64-char SHA-256 hex digest stored in `public.public_links.token_hash`.
 */
export function hashShareToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken, 'utf8').digest('hex');
}

function deriveWrappingKey(secret?: string): Buffer | null {
  const effectiveSecret = secret ?? getEnv().SUPABASE_SECRET_KEY;
  if (!effectiveSecret) {
    return null;
  }
  return crypto.createHmac('sha256', effectiveSecret).update(HKDF_CONTEXT).digest();
}

/**
 * Encrypts a bearer share token with AES-256-GCM so only the backend server (holding
 * SUPABASE_SECRET_KEY) can recover it for the authenticated owner's dashboard UI.
 */
export function sealShareToken(rawToken: string, secret?: string): string | null {
  const key = deriveWrappingKey(secret);
  if (!key) {
    return null;
  }

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(rawToken, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `${TOKEN_SEAL_PREFIX}${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

/**
 * Decrypts a sealed share token previously produced by `sealShareToken`. Returns null on mismatch/tamper.
 */
export function unsealShareToken(sealed: unknown, secret?: string): string | null {
  if (typeof sealed !== 'string' || !sealed.startsWith(TOKEN_SEAL_PREFIX)) {
    return null;
  }

  const key = deriveWrappingKey(secret);
  if (!key) {
    return null;
  }

  const parts = sealed.slice(TOKEN_SEAL_PREFIX.length).split('.');
  if (parts.length !== 3) {
    return null;
  }

  try {
    const [ivB64, tagB64, ciphertextB64] = parts;
    const iv = Buffer.from(ivB64, 'base64url');
    const tag = Buffer.from(tagB64, 'base64url');
    const ciphertext = Buffer.from(ciphertextB64, 'base64url');
    if (iv.length !== 12 || tag.length !== 16) {
      return null;
    }

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString('utf8');
  } catch {
    return null;
  }
}
