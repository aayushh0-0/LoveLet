import { motion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import * as React from 'react';
import Header from './Header';
import Footer from './Footer';
import AuthModal from '../auth/AuthModal';
import { useReducedMotion } from '../../hooks/useMedia';
import { useAuthStore } from '../../stores/auth';

const Layout = React.memo(() => {
  const location = useLocation();
  const isReducedMotion = useReducedMotion();
  const initializeAuth = useAuthStore((state) => state.initialize);
  const isLoginRoute = location.pathname === '/login';
  const isRecipientRoute = location.pathname.startsWith('/v/');
  const isHomeRoute = location.pathname === '/';

  React.useEffect(() => {
    const unsubscribe = initializeAuth();
    return () => unsubscribe();
  }, [initializeAuth]);

  return (
    <div
      className={`flex flex-col overflow-x-hidden ${
        isHomeRoute ? 'h-dvh overflow-hidden bg-[#F7E8CF]' : 'min-h-screen'
      } ${isReducedMotion ? 'reduce-motion' : ''}`.trim()}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-al-hot-pink focus:text-white focus:rounded-lg"
      >
        Skip to main content
      </a>
      {!isLoginRoute && !isRecipientRoute && (
        <motion.div
          initial={isReducedMotion ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: isReducedMotion ? 0.01 : 0.45, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-30"
        >
          <Header />
        </motion.div>
      )}
      <main className={isHomeRoute ? 'min-h-0 flex-1 overflow-hidden' : 'flex-grow'} id="main-content">
        <Outlet />
      </main>
      {!isRecipientRoute && !isHomeRoute && <Footer />}
      {!isRecipientRoute && <AuthModal />}
    </div>
  );
});

Layout.displayName = 'Layout';
export default Layout;
