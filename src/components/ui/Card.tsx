import { motion } from 'framer-motion';
import * as React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'soft' | 'outlined' | 'paper' | 'template';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(({ variant = 'soft', padding = 'md', className = '', children }, ref) => {
  const baseStyles =
    'rounded-3xl transition-all duration-300 border overflow-hidden';

  const variants: Record<string, string> = {
    soft: 'bg-butter-100 border-forest-100 shadow-sm',
    outlined: 'bg-white border-forest-200 shadow-sm',
    paper: 'bg-butter-50 border-forest-200 shadow-md',
    template: 'bg-white border-forest-200 shadow-lg',
  };

  const paddings: Record<string, string> = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <motion.div
      ref={ref}
      whileHover={{ y: -4 }}
      className={`${baseStyles} ${variants[variant]} ${paddings[padding]} ${className}`}
    >
      {children}
    </motion.div>
  );
});

Card.displayName = 'Card';

export default Card;
