import * as React from 'react';

interface FloralBorderProps extends React.SVGProps<SVGSVGElement> {
  size?: 'small' | 'medium' | 'large';
  color?: string;
}

const sizeMap: Record<string, string> = {
  small: 'w-12 h-12',
  medium: 'w-24 h-24',
  large: 'w-40 h-40',
};

const FloralBorder = React.forwardRef<SVGSVGElement, FloralBorderProps>(({ size = 'medium', color = 'forest-200', className = '', ...props }, ref) => {
  return (
    <svg
      ref={ref}
      viewBox="0 0 100 100"
      className={`text-${color} ${sizeMap[size]} ${className}`}
      {...props}
    >
      <path
        d="M 20 20 Q 10 10 0 0 Q -10 10 -20 20 Q -30 30 -30 50 Q -30 70 -20 80 Q -10 90 0 100 Q 10 90 20 80 Q 30 70 30 50 Q 30 30 20 20 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.6}
      />
      <circle cx="5" cy="5" r="2" fill="currentColor" opacity={0.5} />
      <circle cx="95" cy="5" r="2" fill="currentColor" opacity={0.5} />
      <circle cx="5" cy="95" r="2" fill="currentColor" opacity={0.5} />
      <circle cx="95" cy="95" r="2" fill="currentColor" opacity={0.5} />
    </svg>
  );
});

FloralBorder.displayName = 'FloralBorder';

export default FloralBorder;
