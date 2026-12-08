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

export function buildPublicLetterUrl(shareToken: string, origin?: string): string {
  const resolvedOrigin =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : 'https://aestheticletters.app');
  const cleanOrigin = resolvedOrigin.replace(/\/+$/, '');
  return `${cleanOrigin}/v/${encodeURIComponent(shareToken)}`;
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
