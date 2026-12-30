import type { BloomArtProps } from '../types';

export default function BroadLeavesGreenery({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 400 460" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6fbf78" />
          <stop offset="55%" stopColor="#2f7a48" />
          <stop offset="100%" stopColor="#1b4d30" />
        </linearGradient>
        <linearGradient id={`${uid}-grass`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#1f5a38" />
          <stop offset="100%" stopColor="#8fd08a" />
        </linearGradient>
      </defs>
      <g fill={`url(#${uid}-leaf)`}>
        <path d="M200 352 C150 300 92 292 70 250 C118 246 168 286 200 352Z" />
        <path d="M200 352 C250 300 308 292 330 250 C282 246 232 286 200 352Z" />
        <path d="M200 352 C164 286 118 250 96 196 C150 214 182 268 200 352Z" />
        <path d="M200 352 C236 286 282 250 304 196 C250 214 218 268 200 352Z" />
        <path d="M200 352 C188 280 176 230 168 176 C206 214 214 270 200 352Z" />
        <path d="M200 352 C214 284 236 236 252 184 C214 222 198 276 200 352Z" />
      </g>
      <g fill="none" stroke="#d7f0c8" strokeWidth="1.1" opacity="0.55">
        <path d="M200 340 C150 300 110 286 84 258" />
        <path d="M200 340 C250 300 290 286 316 258" />
        <path d="M196 330 C176 286 150 250 118 214" />
        <path d="M204 330 C226 286 256 248 286 214" />
      </g>
      <g fill="none" stroke={`url(#${uid}-grass)`} strokeWidth="2" strokeLinecap="round">
        <path d="M200 352 C176 300 150 250 128 188" />
        <path d="M200 352 C188 292 176 236 164 176" />
        <path d="M200 352 C214 292 228 236 242 178" />
        <path d="M200 352 C230 304 262 252 292 196" />
        <path d="M200 352 C170 318 132 286 98 250" />
        <path d="M200 352 C232 318 270 286 306 250" />
      </g>
    </svg>
  );
}
