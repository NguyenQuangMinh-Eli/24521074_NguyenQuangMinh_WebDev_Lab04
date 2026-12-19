import { lazy, Suspense } from 'react';
import { createBrowserRouter, NavLink, Navigate, Outlet, RouterProvider } from 'react-router';

const PhotoGalleryLayout = lazy(() => import('./hw1-photo-gallery/PhotoGalleryLayout.jsx'));

function GallerySkeleton() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      style={{
        maxWidth: '1120px',
        margin: '0 auto',
        padding: '2rem 1.25rem',
        minHeight: '600px',
      }}
    >
      Loading gallery module...
    </div>
  );
}

function RootShell() {
  return (
    <>
      <header
        style={{
          borderBottom: '1px solid #e2e8f0',
          padding: '0.75rem 1.25rem',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <nav
          aria-label="Lab 04 modules"
          style={{ maxWidth: '1120px', margin: '0 auto', display: 'flex', gap: '1rem' }}
        >
          <NavLink
            to="/hw1"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            style={({ isActive }) => ({
              fontWeight: isActive ? 700 : 500,
              color: isActive ? '#1d4ed8' : '#334155',
              textDecoration: 'none',
            })}
          >
            HW1: Photo Gallery
          </NavLink>
        </nav>
      </header>
      <Outlet />
    </>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootShell />,
    children: [
      { index: true, element: <Navigate to="/hw1" replace /> },
      {
        path: 'hw1',
        element: (
          <Suspense fallback={<GallerySkeleton />}>
            <PhotoGalleryLayout />
          </Suspense>
        ),
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
