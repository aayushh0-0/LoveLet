import * as React from 'react';
import { useReducedMotion } from '../../../hooks/useMedia';
import '../styles/loading.css';

const BouquetLoadingScreen: React.FC = () => {
  const reducedMotion = useReducedMotion();

  return (
    <div
      className="bouquet-loading"
      data-testid="bouquet-loading-screen"
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      role="status"
      aria-live="polite"
    >
      <div className="bouquet-loading-card">
        <div className="bouquet-loading-bloom" data-testid="bouquet-loading-bloom" aria-hidden="true">
          <svg viewBox="0 0 80 80" width="72" height="72">
            <circle cx="40" cy="40" r="7" fill="#C9A86A" />
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <ellipse
                key={angle}
                cx="40"
                cy="24"
                rx="9"
                ry="14"
                fill="#741B20"
                transform={`rotate(${angle} 40 40)`}
              />
            ))}
            <circle cx="40" cy="40" r="5" fill="#F3D48A" />
          </svg>
        </div>
        <p className="bouquet-loading-title">Gathering your bouquet</p>
        <p className="bouquet-loading-copy">Parchment, ribbon, and blooms are being set in place.</p>
      </div>
    </div>
  );
};

export default BouquetLoadingScreen;
