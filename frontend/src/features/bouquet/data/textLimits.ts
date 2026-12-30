export const RECIPIENT_NAME_CHAR_LIMIT = 30;
export const SENDER_NAME_CHAR_LIMIT = 30;
export const MESSAGE_CHAR_LIMIT = 240;

export function countGraphemes(value: string): number {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)).length;
  }
  return Array.from(value).length;
}

export function clipGraphemes(value: string, max: number): string {
  if (countGraphemes(value) <= max) return value;
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const parts = Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value));
    return parts
      .slice(0, max)
      .map((part) => part.segment)
      .join('');
  }
  return Array.from(value).slice(0, max).join('');
}
