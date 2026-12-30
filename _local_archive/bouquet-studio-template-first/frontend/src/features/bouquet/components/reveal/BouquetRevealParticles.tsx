import * as React from 'react';

const GOLD = [
  [18, 22],
  [32, 14],
  [48, 20],
  [66, 16],
  [78, 28],
  [24, 62],
  [72, 58],
  [40, 74],
  [58, 70],
];

const PETALS = [
  [22, 36, -18],
  [70, 34, 16],
  [30, 68, 12],
  [64, 72, -14],
  [46, 18, 8],
];

const BouquetRevealParticles: React.FC = () => (
  <div className="bouquet-reveal-particles" data-testid="bouquet-reveal-particles" aria-hidden="true">
    {GOLD.map(([x, y], index) => (
      <span
        key={`gold-${index}`}
        className="bouquet-reveal-gold"
        style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${index * 70}ms` }}
      />
    ))}
    {PETALS.map(([x, y, rotate], index) => (
      <span
        key={`petal-${index}`}
        className="bouquet-reveal-petal"
        style={{
          left: `${x}%`,
          top: `${y}%`,
          transform: `rotate(${rotate}deg)`,
          animationDelay: `${120 + index * 80}ms`,
        }}
      />
    ))}
  </div>
);

export default BouquetRevealParticles;
