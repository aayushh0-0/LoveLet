import { motion } from 'framer-motion';
import * as React from 'react';

export type CardVariant = 'soft' | 'outlined' | 'paper' | 'template';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  className?: string;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(({ variant = 'soft', padding = 'md', className = '', children }, ref) => {
  const baseStyles =
    'rounded-3xl transition-all duration-300 border overflow-hidden';

  const variants: Record<CardVariant, string> = {
    soft:
      'bg-al-cream border-al-forest-200 shadow-sm',
    outlined:
      'bg-white border-al-forest-200 shadow-sm',
    paper:
      'bg-al-parchment border-al-forest-200 shadow-md',
    template:
      'bg-white border-al-forest-200 shadow-lg',
  };

  const paddings: Record<CardPadding, string> = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const focusStyles =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-al-antique-gold focus-visible:ring-offset-2';

  return (
    <motion.div
      ref={ref}
      whileHover={{ y: -2 }}
      className={`${baseStyles} ${variants[variant]} ${paddings[padding]} ${className} ${focusStyles}`}
    >
      {children}
    </motion.div>
  );
});

Card.displayName = 'Card';

export default Card;
