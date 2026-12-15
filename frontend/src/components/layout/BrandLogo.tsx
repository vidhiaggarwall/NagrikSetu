import { Link } from 'react-router-dom';

interface BrandLogoProps {
  to?: string;
  compact?: boolean;
}

export function BrandLogo({ to = '/', compact = false }: BrandLogoProps) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] rounded-lg">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-metallic)] shadow-sm transition-transform duration-200 group-hover:scale-105">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M6 23V11L16 6L26 11V23"
            stroke="var(--text-on-accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.5 23V15.5H20.5V23"
            stroke="var(--accent-champagne)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="11" r="1.6" fill="var(--text-on-accent)" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-base font-extrabold tracking-tight text-[var(--text-primary)]">
            NagrikSetu
          </span>
          <span className="text-[10px] font-medium tracking-wider uppercase text-[var(--text-secondary)]">
            Civic Intelligence
          </span>
        </span>
      )}
    </Link>
  );
}
