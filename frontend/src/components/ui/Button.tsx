import * as React from 'react';
import { forwardRef } from 'react';
import { motion } from 'framer-motion';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', asChild = false, children, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center font-body transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-al-antique-gold focus-visible:ring-offset-2 focus-visible:ring-offset-al-cream disabled:opacity-50 disabled:pointer-events-none';

    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary:
        'bg-[#244B20] text-[#FFF8E8] border border-[#B99550] rounded-pill font-display font-semibold shadow-[0_5px_16px_rgba(36,75,32,0.20)] hover:bg-[#315D2B] hover:-translate-y-[2px] hover:shadow-[0_8px_20px_rgba(36,75,32,0.30)]',
      secondary:
        'bg-al-parchment text-al-forest-deep hover:bg-al-cream border border-al-border rounded-xl shadow-sm font-medium',
      tertiary:
        'bg-[#FFF2D7] text-[#244B20] border border-[#B99550] rounded-pill font-display font-semibold shadow-sm hover:bg-[#F3E5C5] hover:border-[#B99550]/80',
      ghost:
        'bg-transparent text-al-forest hover:bg-al-cream-light hover:text-al-forest-deep border border-transparent rounded-xl font-medium',
      accent:
        'bg-al-hot-pink text-white hover:bg-[#e12f8f] border border-transparent rounded-xl shadow-sm font-semibold',
    };

    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'px-3.5 py-2 text-sm',
      md: 'px-6 py-2.5 text-base',
      lg: 'px-[30px] py-[16px] min-h-[58px] text-[18px]',
    };

    const mergedClassName = `${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`.trim();

    if (asChild && React.isValidElement<{ className?: string }>(children)) {
      return React.cloneElement(children, {
        ...props,
        className: `${mergedClassName} ${children.props.className ?? ''}`.trim(),
      });
    }

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className={mergedClassName}
        {...(props as Record<string, unknown>)}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
