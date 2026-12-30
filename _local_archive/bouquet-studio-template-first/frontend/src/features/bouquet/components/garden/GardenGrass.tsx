import * as React from 'react';

const BLADES = [
  { d: 'M48 252 C34 228 22 204 18 176', delay: '0s', duration: '6.4s' },
  { d: 'M72 252 C60 222 46 194 38 164', delay: '0.35s', duration: '7.1s' },
  { d: 'M28 252 C16 232 8 212 6 188', delay: '0.62s', duration: '7.4s' },
  { d: 'M96 252 C108 224 124 198 142 172', delay: '0.18s', duration: '6.8s' },
  { d: 'M304 252 C292 222 278 194 262 166', delay: '0.22s', duration: '6.6s' },
  { d: 'M328 252 C342 224 358 198 372 172', delay: '0.52s', duration: '7.3s' },
  { d: 'M352 252 C368 232 382 212 392 188', delay: '0.14s', duration: '6.9s' },
  { d: 'M280 252 C268 226 252 202 236 176', delay: '0.48s', duration: '7.2s' },
  { d: 'M120 254 C114 232 108 212 102 190', delay: '0.8s', duration: '6.2s' },
  { d: 'M256 254 C264 232 272 212 280 190', delay: '0.28s', duration: '6.5s' },
];

const GardenGrass: React.FC = () => (
  <svg
    data-testid="garden-grass"
    className="garden-grass"
    viewBox="0 0 400 260"
    preserveAspectRatio="xMidYMax meet"
    aria-hidden="true"
  >
    {BLADES.map((blade) => (
      <path
        key={blade.d}
        className="garden-grass-blade"
        d={blade.d}
        fill="none"
        stroke="#1F8A5A"
        strokeWidth="1.7"
        strokeLinecap="round"
        style={
          {
            ['--grass-delay' as string]: blade.delay,
            ['--grass-duration' as string]: blade.duration,
          } as React.CSSProperties
        }
      />
    ))}
    {BLADES.map((blade) => (
      <path
        key={`${blade.d}-glow`}
        className="garden-grass-blade"
        d={blade.d}
        fill="none"
        stroke="rgba(125, 249, 255, 0.28)"
        strokeWidth="0.7"
        strokeLinecap="round"
        style={
          {
            ['--grass-delay' as string]: blade.delay,
            ['--grass-duration' as string]: blade.duration,
          } as React.CSSProperties
        }
      />
    ))}
  </svg>
);

export default GardenGrass;
