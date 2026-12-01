import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/theme.css';
import App from './App.jsx';

const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));

const normalizedPath = window.location.pathname.replace(/\/+$/, '');
const isAdmin =
  normalizedPath.endsWith('/admin') ||
  window.location.hash === '#/admin' ||
  new URLSearchParams(window.location.search).get('p') === 'admin';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isAdmin ? (
      <Suspense fallback={null}>
        <AdminPage />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>
);
