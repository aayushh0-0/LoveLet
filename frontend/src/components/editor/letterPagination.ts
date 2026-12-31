import type { LetterPage } from '@letters/shared';

export interface LetterTextRange {
  start: number;
  end: number;
}

export type MeasureLetterRange = (
  text: string,
  start: number,
  end: number,
  pageIndex: number
) => number;

const INLINE_TOKEN_RE = /\*\*[^*]+\*\*|__[^_]+__|\[[^\]]+\]\(https?:\/\/[^\s)]+\)/g;

function getCodePointBoundaries(text: string): number[] {
  const boundaries: number[] = [];
  let offset = 0;
  for (const character of text) {
    offset += character.length;
    boundaries.push(offset);
  }
  return boundaries;
}

function getWordBoundaries(text: string): number[] {
  const boundaries = new Set<number>([text.length]);
  let offset = 0;
  for (const character of text) {
    offset += character.length;
    if (/\s/u.test(character)) boundaries.add(offset);
  }
  return [...boundaries].sort((a, b) => a - b);
}

function lowerBound(values: number[], target: number): number {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (values[middle] < target) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function paginateLetterText(
  text: string,
  pageCapacities: number[],
  measureRange: MeasureLetterRange
): LetterTextRange[] {
  if (!text || pageCapacities.length === 0 || pageCapacities.some((height) => height <= 0)) {
    return [{ start: 0, end: text.length }];
  }

  const codePointBoundaries = getCodePointBoundaries(text);
  const wordBoundaries = getWordBoundaries(text);
  const ranges: LetterTextRange[] = [];
  let start = 0;

  while (start < text.length) {
    const pageIndex = ranges.length;
    const capacity = pageCapacities[Math.min(pageIndex, pageCapacities.length - 1)];
    const findFittingBoundary = (boundaries: number[]) => {
      let low = lowerBound(boundaries, start + 1);
      let high = boundaries.length - 1;
      let best = -1;

      while (low <= high) {
        const middle = Math.floor((low + high) / 2);
        const end = boundaries[middle];
        if (measureRange(text, start, end, pageIndex) <= capacity) {
          best = end;
          low = middle + 1;
        } else {
          high = middle - 1;
        }
      }
      return best;
    };

    let end = findFittingBoundary(wordBoundaries);
    if (end < 0) {
      end = findFittingBoundary(codePointBoundaries);
    }
    if (end < 0) {
      end = codePointBoundaries[lowerBound(codePointBoundaries, start + 1)];
    }

    ranges.push({ start, end });
    start = end;
  }

  return ranges.length > 0 ? ranges : [{ start: 0, end: text.length }];
}

function serializeInlineRange(text: string, start: number, end: number): string {
  const matches = text.matchAll(new RegExp(INLINE_TOKEN_RE.source, 'g'));
  let cursor = start;
  let result = '';

  for (const match of matches) {
    const tokenStart = match.index;
    const token = match[0];
    const tokenEnd = tokenStart + token.length;
    if (tokenEnd <= start || tokenStart >= end) continue;

    if (tokenStart > cursor) {
      result += text.slice(cursor, Math.min(tokenStart, end));
    }

    let visibleStart: number;
    let visibleEnd: number;
    let wrap: (value: string) => string;

    if (token.startsWith('**')) {
      visibleStart = tokenStart + 2;
      visibleEnd = tokenEnd - 2;
      wrap = (value) => `**${value}**`;
    } else if (token.startsWith('__')) {
      visibleStart = tokenStart + 2;
      visibleEnd = tokenEnd - 2;
      wrap = (value) => `__${value}__`;
    } else {
      const labelEnd = token.indexOf('](');
      visibleStart = tokenStart + 1;
      visibleEnd = tokenStart + labelEnd;
      const url = token.slice(labelEnd + 2, -1);
      wrap = (value) => `[${value}](${url})`;
    }

    const contentStart = Math.max(start, visibleStart);
    const contentEnd = Math.min(end, visibleEnd);
    if (contentStart < contentEnd) {
      if (start <= tokenStart && end >= tokenEnd) {
        result += token;
      } else {
        result += wrap(text.slice(contentStart, contentEnd));
      }
    }
    cursor = Math.min(end, tokenEnd);
  }

  if (cursor < end) {
    result += text.slice(cursor, end);
  }
  return result;
}

export function serializeLetterPageRange(
  text: string,
  start: number,
  end: number
): string {
  let segment = serializeInlineRange(text, start, end);
  if (start <= 0 || start >= text.length || !segment) return segment;

  const lineStart = text.lastIndexOf('\n', start - 1) + 1;
  const lineEndIndex = text.indexOf('\n', lineStart);
  const lineEnd = lineEndIndex === -1 ? text.length : lineEndIndex;
  const line = text.slice(lineStart, lineEnd);
  const trimmed = line.trimStart();

  if (start > lineStart && start < lineEnd) {
    if (trimmed.startsWith('> ')) {
      segment = `\n> ${segment}`;
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      segment = `\n- ${segment}`;
    }
  }

  return segment;
}

export function getLetterMessage(pages: LetterPage[]): string {
  const pageMessages = pages.map(
    (page) => page.elements.find((element) => element.type === 'text')?.content.text ?? ''
  );

  if (pages.some((page, index) => index > 0 && page.id.startsWith('auto-page-'))) {
    return pageMessages.join('');
  }

  return pageMessages.filter((message) => message.length > 0).join('\n\n');
}

