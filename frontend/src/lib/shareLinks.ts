import type { CloudLetterSummary } from '@letters/shared';

export type LetterDisplayStatus = 'draft' | 'published' | 'unpublished';

export function resolveLetterDisplayStatus(
  letter: Pick<CloudLetterSummary, 'status' | 'publishedAt'>
): LetterDisplayStatus {
  if (letter.status === 'published') {
    return 'published';
  }
  if (letter.publishedAt) {
    return 'unpublished';
  }
  return 'draft';
}

export const PRODUCTION_PUBLIC_APP_ORIGIN = 'https://aesthetic-letters.pages.dev';

export interface ResolvePublicOriginOptions {
  origin?: string;
  isProduction?: boolean;
  configuredOrigin?: string;
  windowOrigin?: string;
}

function isLoopbackHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '[::1]' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.localhost')
  );
}

function normalizeValidHttpOrigin(
  raw: string | undefined,
  allowLocalhost: boolean
): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }
    if (!allowLocalhost && (isLoopbackHostname(parsed.hostname) || parsed.protocol !== 'https:')) {
      return null;
    }
    return parsed.origin.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function resolvePublicShareOrigin(options: ResolvePublicOriginOptions = {}): string {
  const isProd =
    options.isProduction ??
    (import.meta.env.PROD && import.meta.env.MODE !== 'test');

  if (options.origin) {
    const explicit = normalizeValidHttpOrigin(options.origin, !isProd);
    if (explicit) return explicit;
  }

  const configured = normalizeValidHttpOrigin(
    options.configuredOrigin ?? import.meta.env.VITE_PUBLIC_APP_URL,
    !isProd
  );
  if (configured) {
    return configured;
  }

  if (isProd) {
    return PRODUCTION_PUBLIC_APP_ORIGIN;
  }

  const browserOrigin = normalizeValidHttpOrigin(
    options.windowOrigin ?? (typeof window !== 'undefined' ? window.location.origin : undefined),
    true
  );
  if (browserOrigin) {
    return browserOrigin;
  }

  return PRODUCTION_PUBLIC_APP_ORIGIN;
}

export function buildPublicLetterUrl(
  shareToken: string,
  originOrOptions?: string | ResolvePublicOriginOptions
): string {
  const options =
    typeof originOrOptions === 'string'
      ? { origin: originOrOptions }
      : originOrOptions;
  const resolvedOrigin = resolvePublicShareOrigin(options).replace(/\/+$/, '');
  return `${resolvedOrigin}/v/${encodeURIComponent(shareToken)}`;
}

export function buildWhatsAppShareUrl(
  shareUrl: string,
  recipientName?: string,
  letterTitle?: string
): string {
  const recipientPart = recipientName?.trim() ? ` for ${recipientName.trim()}` : '';
  const titlePart = letterTitle?.trim() ? ` — "${letterTitle.trim()}"` : '';
  const text = `I crafted a handwritten digital keepsake${recipientPart}${titlePart} on Aesthetic Letters. Break the wax seal to open it here: ${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
