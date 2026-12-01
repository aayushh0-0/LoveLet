import { Outlet } from 'react-router-dom';
import * as React from 'react';
import Header from './Header';
import Footer from './Footer';

const Layout = React.memo(() => {
  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-pink-default focus:text-white focus:rounded-lg"
      >
        Skip to main content
      </a>
      <Header />
      <main className="flex-grow" id="main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
});

Layout.displayName = 'Layout';
export default Layout;
