import { Outlet } from 'react-router-dom';
import * as React from 'react';
import Header from './Header';
import Footer from './Footer';
import AuthModal from '../auth/AuthModal';
import { useReducedMotion } from '../../hooks/useMedia';
import { useAuthStore } from '../../stores/auth';

const Layout = React.memo(() => {
  const isReducedMotion = useReducedMotion();
  const initializeAuth = useAuthStore((state) => state.initialize);

  React.useEffect(() => {
    const unsubscribe = initializeAuth();
    return () => unsubscribe();
  }, [initializeAuth]);

  return (
    <div className={`min-h-screen flex flex-col overflow-x-hidden ${isReducedMotion ? 'reduce-motion' : ''}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-al-hot-pink focus:text-white focus:rounded-lg"
      >
        Skip to main content
      </a>
      <Header />
      <main className="flex-grow" id="main-content">
        <Outlet />
      </main>
      <Footer />
      <AuthModal />
    </div>
  );
});

Layout.displayName = 'Layout';
export default Layout;
