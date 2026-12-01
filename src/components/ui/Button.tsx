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
      'rounded-xl font-body transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';

    const variants: Record<string, string> = {
      primary: 'bg-[#244B20] text-[#FFF8E8] border border-[#B99550] rounded-[9999px] px-[30px] py-[16px] min-h-[58px] font-display font-semibold text-[18px] shadow-[0_5px_16px_rgba(36,75,32,0.20)] hover:bg-[#315D2B] hover:-translate-y-[2px] hover:shadow-[0_8px_20px_rgba(36,75,32,0.30)] transition-all duration-200',
      secondary: 'bg-butter-200 text-forest-800 hover:bg-butter-300 active:scale-95 shadow-sm border border-forest-200',
      tertiary: 'bg-[#FFF2D7] text-[#244B20] border border-[#B99550] rounded-[9999px] px-[30px] py-[16px] min-h-[58px] font-display font-semibold text-[18px] shadow-sm hover:bg-[#F3E5C5] hover:border-[#B99550]/80 transition-all duration-200',
      ghost: 'bg-transparent text-forest-600 hover:bg-butter-100 active:scale-95 border border-transparent',
      accent: 'bg-pink-default text-white hover:bg-pink-600 active:scale-95 shadow-sm',
    };

    const sizes: Record<string, string> = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-6 py-2.5 text-base',
      lg: 'px-8 py-4 text-lg',
    };

    const mergedClassName = `${baseStyles} ${sizes[size]} ${variants[variant]} ${className}`;

    if (asChild) {
      return (
        <motion.a
          ref={ref as React.Ref<HTMLAnchorElement>}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={mergedClassName}
          {...(props as Record<string, unknown>)}
        >
          {children}
        </motion.a>
      );
    }

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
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
