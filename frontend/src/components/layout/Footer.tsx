import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)]">
      <div className="page-shell py-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <BrandLogo />
            <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              Bridging Citizens. Building Better Cities. An intelligent civic platform connecting residents
              with municipal departments for transparent, prioritised urban resolution.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link to="/map" className="hover:text-[var(--accent-primary)] transition-colors">
                  Interactive City Map
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-[var(--accent-primary)] transition-colors">
                  Track Complaint
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[var(--accent-primary)] transition-colors">
                  System Architecture
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[var(--accent-primary)] transition-colors">
                  About NagrikSetu
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Access Portals
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link to="/login" className="hover:text-[var(--accent-primary)] transition-colors">
                  Citizen Sign In
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-[var(--accent-primary)] transition-colors">
                  Admin Command Centre
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-[var(--accent-primary)] transition-colors">
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
          <p>© {CURRENT_YEAR} NagrikSetu Civic Intelligence Platform. All rights reserved.</p>
          <p>Liquid Amethyst Design System • OpenStreetMap &amp; Leaflet</p>
        </div>
      </div>
    </footer>
  );
}
