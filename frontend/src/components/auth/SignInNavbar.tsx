import { motion } from 'framer-motion';
import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';
import Header from '../layout/Header';

/**
 * Reuses the shared Stitch parchment navbar for the Sign In view with a
 * gentle downward entrance animation while keeping nav state single-sourced.
 */
const SignInNavbar: React.FC = React.memo(() => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.48, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-30"
    >
      <Header />
    </motion.div>
  );
});

SignInNavbar.displayName = 'SignInNavbar';

export default SignInNavbar;
