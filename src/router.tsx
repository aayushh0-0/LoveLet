import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/layout/Layout';
import HomePage from './pages/Home';
import GalleryPage from './pages/Gallery';
import CreatePage from './pages/Create';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'gallery', element: <GalleryPage /> },
      { path: 'create', element: <CreatePage /> },
    ],
  },
]);
