import { forwardRef, useId } from 'react';

interface WaxSealProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  color?: string;
  isOpen?: boolean;
  variant?: 'default' | 'burgundy-feather';
}

const WaxSeal = forwardRef<SVGSVGElement, WaxSealProps>(
  (
    {
      size = 48,
      color = '#FF3EA5',
      isOpen = false,
      variant = 'default',
      className = '',
      ...props
    },
    ref
  ) => {
    const gradientId = useId().replace(/:/g, '-');

    if (variant === 'burgundy-feather') {
      const outerGradId = `${gradientId}-outer`;
      const innerGradId = `${gradientId}-inner`;
      const goldGradId = `${gradientId}-gold`;

      return (
        <svg
          ref={ref}
          width={size}
          height={size}
          viewBox="0 0 120 120"
          className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''} ${className}`.trim()}
          {...props}
        >
          <defs>
            <radialGradient id={outerGradId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#A63440" />
              <stop offset="52%" stopColor="#76242B" />
              <stop offset="100%" stopColor="#450F15" />
            </radialGradient>
            <radialGradient id={innerGradId} cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#892B34" />
              <stop offset="70%" stopColor="#661B22" />
              <stop offset="100%" stopColor="#4A1018" />
            </radialGradient>
            <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5DC9F" />
              <stop offset="50%" stopColor="#D4AF6A" />
              <stop offset="100%" stopColor="#9C7838" />
            </linearGradient>
          </defs>

          {/* Organic melted wax outer silhouette */}
          <path
            d="M60 4C70 4 79 8 87 12C95 16 104 22 109 31C114 40 116 50 115 60C115 70 112 81 106 90C100 99 91 107 81 111C71 115 60 116 49 114C38 113 28 109 20 101C12 93 7 82 5 71C3 60 4 49 8 39C12 29 19 19 28 13C37 7 48 4 60 4Z"
            fill={`url(#${outerGradId})`}
            stroke="#3C0B11"
            strokeWidth="2.5"
          />

          {/* Subtle rim highlight */}
          <circle
            cx="60"
            cy="60"
            r="46"
            fill="none"
            stroke="rgba(255, 224, 198, 0.22)"
            strokeWidth="1.5"
          />

          {/* Recessed inner stamp well */}
          <circle
            cx="60"
            cy="60"
            r="40"
            fill={`url(#${innerGradId})`}
            stroke="#3D0C12"
            strokeWidth="2"
          />

          {/* Embossed antique-gold double ring */}
          <circle
            cx="60"
            cy="60"
            r="35"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="1.4"
            strokeOpacity="0.85"
          />
          <circle
            cx="60"
            cy="60"
            r="31"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="0.7"
            strokeDasharray="2 2.5"
            strokeOpacity="0.7"
          />

          {/* Embossed Gold Feather / Quill Emblem */}
          <g transform="translate(60 60) rotate(24) translate(-60 -60)">
            {/* Quill shaft */}
            <path
              d="M60 88C60 72 60 49 61 30"
              stroke={`url(#${goldGradId})`}
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
            {/* Left feather vanes */}
            <path
              d="M60 71C51 67 45 58 46 47C51 50 56 56 60 64Z"
              fill={`url(#${goldGradId})`}
              fillOpacity="0.92"
            />
            <path
              d="M60 58C50 54 46 44 49 34C54 38 58 45 60 52Z"
              fill={`url(#${goldGradId})`}
              fillOpacity="0.88"
            />
            <path
              d="M61 44C54 40 52 33 56 26C59 30 61 36 61 42Z"
              fill={`url(#${goldGradId})`}
              fillOpacity="0.94"
            />
            {/* Right feather vanes */}
            <path
              d="M60 67C69 63 75 54 73 43C68 47 63 53 60 61Z"
              fill={`url(#${goldGradId})`}
              fillOpacity="0.88"
            />
            <path
              d="M60 54C69 50 73 40 70 30C65 34 62 41 60 48Z"
              fill={`url(#${goldGradId})`}
              fillOpacity="0.92"
            />
            <path
              d="M61 41C67 37 68 31 64 25C62 29 61 35 61 40Z"
              fill={`url(#${goldGradId})`}
              fillOpacity="0.95"
            />
            {/* Fine feather barb accents */}
            <path
              d="M52 60L58 63M51 47L58 51M68 57L62 60M68 44L62 48"
              stroke="#5A151C"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeOpacity="0.65"
            />
          </g>
        </svg>
      );
    }

    return (
      <svg
        ref={ref}
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''} ${className}`.trim()}
        {...props}
      >
        <defs>
          <radialGradient id={gradientId} cx="50%" cy="50%" r="50%" fx="30%" fy="30%">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor="#B01E7C" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill={`url(#${gradientId})`} stroke="#8A0A5A" strokeWidth="2" />
        <path
          d="M 50 30 Q 70 30 70 50 Q 70 70 50 70 Q 30 70 30 50 Q 30 30 50 30 Z"
          fill="none"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="1"
        />
        <circle cx="50" cy="50" r="8" fill="#E658C3" opacity={0.8} />
      </svg>
    );
  }
);

WaxSeal.displayName = 'WaxSeal';

export default WaxSeal;
