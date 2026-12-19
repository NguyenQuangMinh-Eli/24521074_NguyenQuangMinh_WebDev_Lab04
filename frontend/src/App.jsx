import { lazy, Suspense } from 'react';
import { createBrowserRouter, NavLink, Navigate, Outlet, RouterProvider } from 'react-router';

const PhotoGalleryLayout = lazy(() => import('./hw1-photo-gallery/PhotoGalleryLayout.jsx'));
const SwipeDeck = lazy(() => import('./hw2-swipe-deck/SwipeDeck.jsx'));
const FairPlayAppealPortal = lazy(
  () => import('./hw3-fairplay-tribunal/FairPlayAppealPortal.jsx')
);
const DossierView = lazy(() => import('./hw3-fairplay-tribunal/DossierView.jsx'));

function ModuleSkeleton({ label = 'Loading module...' }) {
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
      {label}
    </div>
  );
}

const navLinkStyle = ({ isActive }) => ({
  fontWeight: isActive ? 700 : 500,
  color: isActive ? '#1d4ed8' : '#334155',
  textDecoration: 'none',
});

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
          style={{
            maxWidth: '1120px',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.25rem',
          }}
        >
          <NavLink
            to="/hw1"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            style={navLinkStyle}
          >
            HW1: Photo Gallery
          </NavLink>
          <NavLink
            to="/hw2"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            style={navLinkStyle}
          >
            HW2: Swipe Deck
          </NavLink>
          <NavLink
            to="/hw3/dossier/himass"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            style={navLinkStyle}
          >
            HW3: Fair-Play Tribunal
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
          <Suspense fallback={<ModuleSkeleton label="Loading gallery module..." />}>
            <PhotoGalleryLayout />
          </Suspense>
        ),
      },
      {
        path: 'hw2',
        element: (
          <Suspense fallback={<ModuleSkeleton label="Loading swipe deck module..." />}>
            <SwipeDeck />
          </Suspense>
        ),
      },
      {
        path: 'hw3',
        element: (
          <Suspense fallback={<ModuleSkeleton label="Loading tribunal portal..." />}>
            <FairPlayAppealPortal />
          </Suspense>
        ),
        children: [
          { index: true, element: <Navigate to="/hw3/dossier/himass" replace /> },
          {
            path: 'dossier/:playerID',
            element: (
              <Suspense fallback={<ModuleSkeleton label="Loading player dossier..." />}>
                <DossierView />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
