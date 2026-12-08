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

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'gallery', element: <GalleryPage /> },
      { path: 'create', element: <CreatePage /> },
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
