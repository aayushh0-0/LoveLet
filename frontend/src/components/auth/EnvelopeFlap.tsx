import * as React from 'react';

export type EnvelopeFlapSide = 'back' | 'left' | 'right' | 'bottom';

interface EnvelopeFlapProps {
  side: EnvelopeFlapSide;
  gradientId: string;
  filterId?: string;
}

/**
 * Reusable burgundy envelope flap geometry used inside VintageEnvelope
 * for the open back interior flap and folded left, right, and bottom front flaps.
 */
const EnvelopeFlap: React.FC<EnvelopeFlapProps> = ({ side, gradientId, filterId }) => {
  if (side === 'back') {
    return (
      <polygon
        points="0,128 370,6 740,128 740,225 0,225"
        fill={`url(#${gradientId})`}
        stroke="#C9A86A"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
    );
  }

  if (side === 'left') {
    return (
      <polygon
        points="0,36 370,180 0,272"
        fill={`url(#${gradientId})`}
        filter={filterId ? `url(#${filterId})` : undefined}
        stroke="#9A414A"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
    );
  }

  if (side === 'right') {
    return (
      <polygon
        points="740,36 370,180 740,272"
        fill={`url(#${gradientId})`}
        filter={filterId ? `url(#${filterId})` : undefined}
        stroke="#9A414A"
        strokeOpacity="0.3"
        strokeWidth="1"
      />
    );
  }

  return (
    <polygon
      points="0,272 370,130 740,272"
      fill={`url(#${gradientId})`}
      filter={filterId ? `url(#${filterId})` : undefined}
      stroke="#B85B64"
      strokeOpacity="0.42"
      strokeWidth="1.2"
    />
  );
};

export default EnvelopeFlap;
