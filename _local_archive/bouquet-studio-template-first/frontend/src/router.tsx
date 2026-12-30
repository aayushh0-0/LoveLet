import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import HomePage from './pages/Home';
import GalleryPage from './pages/Gallery';
import CreatePage from './pages/Create';
import LoginPage from './pages/Login';
import AuthCallbackPage from './pages/AuthCallback';
import DashboardPage from './pages/Dashboard';
import RecipientLetterPage from './pages/RecipientLetter';
import BouquetLoadingScreen from './features/bouquet/components/BouquetLoadingScreen';

const BouquetGardenPage = lazy(() => import('./features/bouquet/pages/BouquetGardenPage'));
const BouquetStudioPage = lazy(() => import('./features/bouquet/pages/BouquetStudioPage'));
const BouquetTemplateEditorPage = lazy(() => import('./features/bouquet/pages/BouquetTemplateEditorPage'));
const BouquetLegacyPage = lazy(() => import('./features/bouquet/pages/BouquetLegacyPage'));
const BouquetRevealPage = lazy(() => import('./features/bouquet/pages/BouquetRevealPage'));

function BouquetRoute({ children }: { children: ReactNode }) {
  return <Suspense fallback={<BouquetLoadingScreen />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'gallery', element: <GalleryPage /> },
      { path: 'create', element: <CreatePage /> },
      {
        path: 'bouquet',
        element: (
          <BouquetRoute>
            <BouquetGardenPage />
          </BouquetRoute>
        ),
      },
      {
        path: 'bouquet/studio',
        element: (
          <BouquetRoute>
            <BouquetStudioPage />
          </BouquetRoute>
        ),
      },
      {
        path: 'bouquet/studio/:templateId',
        element: (
          <BouquetRoute>
            <BouquetTemplateEditorPage />
          </BouquetRoute>
        ),
      },
      {
        path: 'bouquet/legacy',
        element: (
          <BouquetRoute>
            <BouquetLegacyPage />
          </BouquetRoute>
        ),
      },
      {
        path: 'bouquet/reveal',
        element: (
          <BouquetRoute>
            <BouquetRevealPage />
          </BouquetRoute>
        ),
      },
      { path: 'login', element: <LoginPage /> },
      { path: 'auth/callback', element: <AuthCallbackPage /> },
      { path: 'v/:token', element: <RecipientLetterPage /> },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
