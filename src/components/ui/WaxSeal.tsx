import { forwardRef, useId } from 'react';

interface WaxSealProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  color?: string;
  isOpen?: boolean;
}

const WaxSeal = forwardRef<SVGSVGElement, WaxSealProps>(({ size = 48, color = '#FF3EA5', isOpen = false, className = '', ...props }, ref) => {
  const gradientId = useId().replace(/:/g, '-');

  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''} ${className}`}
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
});

WaxSeal.displayName = 'WaxSeal';

export default WaxSeal;
