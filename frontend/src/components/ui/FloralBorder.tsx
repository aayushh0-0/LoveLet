import * as React from 'react';

type FloralColor = 'forest' | 'sage' | 'antique-gold' | 'hot-pink' | 'muted';

interface FloralBorderProps extends React.SVGProps<SVGSVGElement> {
  size?: 'small' | 'medium' | 'large';
  color?: FloralColor;
}

const sizeMap: Record<NonNullable<FloralBorderProps['size']>, string> = {
  small: 'w-12 h-12',
  medium: 'w-24 h-24',
  large: 'w-40 h-40',
};

const colorMap: Record<FloralColor, string> = {
  forest: 'text-al-forest',
  sage: 'text-al-sage',
  'antique-gold': 'text-al-antique-gold',
  'hot-pink': 'text-al-hot-pink',
  muted: 'text-al-muted',
};

const FloralBorder = React.forwardRef<SVGSVGElement, FloralBorderProps>(
  ({ size = 'medium', color = 'forest', className = '', ...props }, ref) => {
    return (
      <svg
        ref={ref}
        viewBox="0 0 100 100"
        fill="none"
        className={`${colorMap[color]} ${sizeMap[size]} ${className}`.trim()}
        aria-hidden="true"
        {...props}
      >
        {/* Botanical corner vine and blossom framed cleanly inside 0..100 */}
        <path
          d="M 14 86 C 14 48, 28 24, 86 14"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity={0.7}
        />
        <path
          d="M 28 58 Q 18 42 32 34 Q 44 46 28 58 Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          opacity={0.65}
        />
        <path
          d="M 58 28 Q 42 18 34 32 Q 46 44 58 28 Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          opacity={0.65}
        />
        <circle cx="24" cy="24" r="5" stroke="currentColor" strokeWidth="2" opacity={0.75} />
        <circle cx="24" cy="24" r="2" fill="currentColor" opacity={0.8} />
        <circle cx="8" cy="8" r="2" fill="currentColor" opacity={0.5} />
        <circle cx="92" cy="8" r="2" fill="currentColor" opacity={0.5} />
        <circle cx="8" cy="92" r="2" fill="currentColor" opacity={0.5} />
        <circle cx="92" cy="92" r="2" fill="currentColor" opacity={0.5} />
      </svg>
    );
  }
);

FloralBorder.displayName = 'FloralBorder';

export default FloralBorder;
