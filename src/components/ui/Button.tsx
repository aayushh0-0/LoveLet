import { forwardRef } from 'react';
import { motion } from 'framer-motion';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'romantic' | 'ghost' | 'accent';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
  loading?: boolean;
  className?: string;
  disabled?: boolean;
  children?: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', asChild = false, loading = false, disabled, children, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center gap-2 rounded-xl font-body transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-al-forest-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none';

    const variants: Record<ButtonVariant, string> = {
      primary:
        'bg-al-forest-700 text-al-cream border border-al-antique-gold rounded-[9999px] font-display font-semibold text-[18px] shadow-[0_5px_16px_rgba(36,75,32,0.20)] hover:bg-al-forest-600 hover:-translate-y-[2px] hover:shadow-[0_8px_20px_rgba(36,75,32,0.30)]',
      secondary:
        'bg-al-cream border border-al-antique-gold rounded-[9999px] font-display font-semibold text-[16px] text-al-forest-deep shadow-sm hover:bg-al-parchment',
      romantic:
        'bg-al-hot-pink text-white border border-al-hot-pink-700 rounded-[9999px] font-display font-semibold text-[16px] shadow-sm hover:bg-al-hot-pink-600',
      tertiary:
        'bg-al-cream-light text-al-forest-700 border border-al-antique-gold rounded-[9999px] font-display font-semibold text-[16px] shadow-sm hover:bg-al-cream-100 hover:border-al-antique-gold/80',
      ghost:
        'bg-transparent text-al-forest-600 hover:bg-al-cream-100 active:scale-95 border border-transparent',
      accent:
        'bg-al-hot-pink text-white hover:bg-al-hot-pink-600 active:scale-95 shadow-sm',
    };

    const sizes: Record<ButtonSize, string> = {
      sm: 'px-4 py-1.5 text-sm min-h-[36px]',
      md: 'px-6 py-2.5 text-base min-h-[44px]',
      lg: 'px-8 py-4 text-lg min-h-[54px]',
    };

    const mergedClassName = `${baseStyles} ${sizes[size]} ${variants[variant]} ${className}`;
    const isDisabled = disabled || loading;

    if (asChild) {
      return (
        <motion.a
          ref={ref as React.Ref<HTMLAnchorElement>}
          whileHover={{ scale: isDisabled ? 1 : 1.05 }}
          whileTap={{ scale: isDisabled ? 1 : 0.95 }}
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
        whileHover={{ scale: isDisabled ? 1 : 1.05 }}
        whileTap={{ scale: isDisabled ? 1 : 0.95 }}
        className={mergedClassName}
        disabled={isDisabled}
        {...props}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span
              className="inline-block h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin"
              aria-hidden="true"
            />
            <span>Saving…</span>
          </span>
        ) : (
          children
        )}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
