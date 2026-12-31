import { describe, expect, it } from 'vitest';
import {
  getLetterMessage,
  paginateLetterText,
  serializeLetterPageRange,
} from '../components/editor/letterPagination';

describe('letter pagination', () => {
  it('keeps a short letter on one page', () => {
    const text = 'A short note for a dear friend.';
    const pages = paginateLetterText(text, [100, 120], (_, start, end) => end - start);

    expect(pages).toEqual([{ start: 0, end: text.length }]);
  });

  it('continues overflowing text onto a second page without gaps or duplicates', () => {
    const text = 'one two three four five six seven eight nine ten';
    const pages = paginateLetterText(text, [18, 100], (_, start, end) => end - start);

    expect(pages).toHaveLength(2);
    expect(pages.map(({ start, end }) => text.slice(start, end)).join('')).toBe(text);
    expect(pages[0].end).toBeLessThan(text.length);
  });

  it('creates three or more pages using each page capacity', () => {
    const text = 'one two three four five six seven eight nine ten eleven twelve';
    const pages = paginateLetterText(text, [12, 8], (_, start, end) => end - start);

    expect(pages.length).toBeGreaterThanOrEqual(3);
    expect(pages.map(({ start, end }) => text.slice(start, end)).join('')).toBe(text);
  });

  it('reflows deleted or middle-edited text without retaining stale page ranges', () => {
    const original = 'one two three four five six seven eight nine ten';
    const capacities = [20, 20];
    const measure = (_text: string, start: number, end: number) => end - start;
    const originalPages = paginateLetterText(original, capacities, measure);
    const shortened = 'one two three';
    const shortenedPages = paginateLetterText(shortened, capacities, measure);
    const edited = 'one two changed four five six seven eight nine ten';
    const editedPages = paginateLetterText(edited, capacities, measure);

    expect(shortenedPages).toHaveLength(1);
    expect(editedPages.map(({ start, end }) => edited.slice(start, end)).join('')).toBe(edited);
    expect(originalPages.length).toBeGreaterThan(shortenedPages.length);
  });

  it('keeps rich inline formatting when a page boundary crosses bold or link text', () => {
    const boldText = '**a treasured memory shared between pages**';
    const boldBoundary = boldText.indexOf('shared');
    const boldFirst = serializeLetterPageRange(boldText, 0, boldBoundary);
    const boldSecond = serializeLetterPageRange(boldText, boldBoundary, boldText.length);
    const linkText = '[a very long label](https://example.com/letter)';
    const linkBoundary = linkText.indexOf('long');
    const linkFirst = serializeLetterPageRange(linkText, 0, linkBoundary);
    const linkSecond = serializeLetterPageRange(linkText, linkBoundary, linkText.length);

    expect(boldFirst).toBe('**a treasured memory **');
    expect(boldSecond).toBe('**shared between pages**');
    expect(linkFirst).toBe('[a very ](https://example.com/letter)');
    expect(linkSecond).toBe('[long label](https://example.com/letter)');
  });

  it('preserves paragraph, list, quote, and long-word content across boundaries', () => {
    const text = `A very long paragraph with many words.\n\n- A list item\n> A thoughtful quote\n${'unbroken'.repeat(18)}`;
    const pages = paginateLetterText(text, [24, 24], (_, start, end) => end - start);

    expect(pages.length).toBeGreaterThan(3);
    expect(pages.map(({ start, end }) => text.slice(start, end)).join('')).toBe(text);
    expect(text).toContain('\n\n- A list item\n> A thoughtful quote\n');
  });

  it('joins auto-generated page segments exactly and legacy manual pages with paragraph spacing', () => {
    const base = {
      letterId: 'local-draft',
      layoutType: 'centered' as const,
      backgroundConfig: { color: '#fff', texture: 'none' as const },
    };
    const makePage = (id: string, text: string) => ({
      ...base,
      id,
      orderIndex: 0,
      elements: [
        {
          id: `${id}-text`,
          pageId: id,
          type: 'text' as const,
          content: { text },
          styleConfig: {},
          orderIndex: 0,
        },
      ],
    });

    expect(getLetterMessage([makePage('page-1', 'first'), makePage('auto-page-2', ' second')]))
      .toBe('first second');
    expect(getLetterMessage([makePage('page-1', 'first'), makePage('page-2', 'second')]))
      .toBe('first\n\nsecond');
  });
});
