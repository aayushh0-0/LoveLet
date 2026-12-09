import * as React from 'react';

const INLINE_TOKEN_RE = /(\*\*[^*]+\*\*|__[^_]+__|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;

function renderInlineTokens(line: string, lineKey: string): React.ReactNode[] {
  const parts = line.split(INLINE_TOKEN_RE);
  return parts.map((part, idx) => {
    const key = `${lineKey}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('__') && part.endsWith('__') && part.length > 4) {
      return (
        <span key={key} className="underline underline-offset-4 decoration-[#7A1C24]/55">
          {part.slice(2, -2)}
        </span>
      );
    }
    const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(part);
    if (linkMatch) {
      return (
        <a
          key={key}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-[#7A1C24]/70 underline-offset-4 text-[#7A1C24] hover:text-[#2D5A27]"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

/**
 * Safely renders letter body text with inline bold (**text**), underline (__text__),
 * HTTP(S) links ([label](url)), bullet lines (- item), and blockquotes (> quote)
 * using React nodes only.
 */
export function renderFormattedLetterText(text: string): React.ReactNode {
  if (!text) {
    return 'Your heartfelt message will appear here as you write...';
  }

  const lines = text.split('\n');
  return lines.map((line, index) => {
    const trimmedStart = line.trimStart();
    const key = `line-${index}`;

    if (trimmedStart.startsWith('> ')) {
      return (
        <span
          key={key}
          className="my-1.5 block border-l-2 border-[#C9A86A] pl-3 italic text-[#5A4234]/95"
        >
          {renderInlineTokens(trimmedStart.slice(2), key)}
        </span>
      );
    }

    if (trimmedStart.startsWith('- ') || trimmedStart.startsWith('• ')) {
      return (
        <span key={key} className="flex items-start gap-2 my-0.5">
          <span aria-hidden="true" className="text-[#7A1C24] font-bold">
            •
          </span>
          <span className="flex-1">{renderInlineTokens(trimmedStart.slice(2), key)}</span>
        </span>
      );
    }

    if (line.length === 0) {
      return (
        <span key={key} className="block h-3" aria-hidden="true" />
      );
    }

    return (
      <span key={key} className="block">
        {renderInlineTokens(line, key)}
      </span>
    );
  });
}
