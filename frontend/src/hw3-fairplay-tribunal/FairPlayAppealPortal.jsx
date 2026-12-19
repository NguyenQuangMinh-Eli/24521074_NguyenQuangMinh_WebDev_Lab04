import { NavLink, Outlet } from 'react-router';
import './FairPlayAppealPortal.css';

export default function FairPlayAppealPortal() {
  return (
    <section className="tribunal-shell" aria-labelledby="tribunal-heading">
      <header className="tribunal-header">
        <p className="tribunal-eyebrow">HW3 · Context Form Engine &amp; Zero-Drift SLA</p>
        <h1 id="tribunal-heading">Esports Fair-Play Appeal Tribunal</h1>
      </header>

      <div className="tribunal-layout">
        <nav className="tribunal-sidebar" aria-label="Player dossiers">
          <NavLink
            to="/hw3/dossier/himass"
            className={({ isActive }) => (isActive ? 'dossier-link active' : 'dossier-link')}
          >
            Himass Dossier
          </NavLink>
          <NavLink
            to="/hw3/dossier/tanvuu"
            className={({ isActive }) => (isActive ? 'dossier-link active' : 'dossier-link')}
          >
            TanVuu Dossier
          </NavLink>
        </nav>

        <main className="tribunal-content">
          <Outlet />
        </main>
      </div>
    </section>
  );
}
