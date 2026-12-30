import type { BloomArtProps } from '../types';

export default function RoundLeafGreenery({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 400 460" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-round`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#b7e0a8" />
          <stop offset="60%" stopColor="#4f9a5c" />
          <stop offset="100%" stopColor="#245c38" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="#2f6b42" strokeWidth="2.4" strokeLinecap="round">
        <path d="M200 352 C168 310 128 286 92 268" />
        <path d="M200 352 C232 310 272 286 308 268" />
        <path d="M200 352 C176 300 150 250 124 206" />
        <path d="M200 352 C226 300 254 250 282 206" />
        <path d="M200 352 C200 300 198 248 196 198" />
      </g>
      <g fill={`url(#${uid}-round)`}>
        <ellipse cx="108" cy="262" rx="16" ry="12" transform="rotate(-24 108 262)" />
        <ellipse cx="132" cy="246" rx="15" ry="11" transform="rotate(-10 132 246)" />
        <ellipse cx="292" cy="262" rx="16" ry="12" transform="rotate(24 292 262)" />
        <ellipse cx="268" cy="246" rx="15" ry="11" transform="rotate(10 268 246)" />
        <ellipse cx="136" cy="214" rx="14" ry="11" transform="rotate(-18 136 214)" />
        <ellipse cx="264" cy="214" rx="14" ry="11" transform="rotate(18 264 214)" />
        <ellipse cx="188" cy="214" rx="13" ry="10" />
        <ellipse cx="214" cy="228" rx="13" ry="10" />
        <ellipse cx="160" cy="286" rx="14" ry="11" transform="rotate(-30 160 286)" />
        <ellipse cx="240" cy="286" rx="14" ry="11" transform="rotate(30 240 286)" />
      </g>
      <g fill="#c45d62">
        <circle cx="118" cy="236" r="3.2" />
        <circle cx="126" cy="230" r="2.6" />
        <circle cx="282" cy="236" r="3.2" />
        <circle cx="274" cy="230" r="2.6" />
        <circle cx="176" cy="232" r="2.8" />
        <circle cx="226" cy="246" r="2.8" />
      </g>
      <g fill="none" stroke="#dff3d2" strokeWidth="0.9" opacity="0.6">
        <path d="M100 262 C108 258 116 258 122 262" />
        <path d="M284 262 C292 258 300 258 306 262" />
        <path d="M180 214 C188 210 196 210 202 214" />
      </g>
    </svg>
  );
}
