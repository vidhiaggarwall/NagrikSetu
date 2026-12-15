export function CitySkyline({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skylineGrad" x1="400" y1="20" x2="400" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.34" />
          <stop offset="65%" stopColor="var(--accent-metallic)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--bg-primary)" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="spireGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent-champagne)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Distant Architectural Silhouettes */}
      <path
        d="M0 320V242H54V192H106V230H148V154H202V208H248V118H298V186H344V88H376V46L390 22L404 46V88H434V162H486V104H544V180H598V134H654V212H706V166H756V228H800V320H0Z"
        fill="url(#skylineGrad)"
        stroke="var(--border-subtle)"
        strokeWidth="1.2"
      />

      {/* Spire Beacon */}
      <line x1="390" y1="12" x2="390" y2="46" stroke="url(#spireGlow)" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="390" cy="12" r="3.5" fill="var(--accent-champagne)" />

      {/* Subtle Illuminated Windows */}
      <g fill="var(--accent-champagne)" fillOpacity="0.55">
        <rect x="264" y="138" width="6" height="10" rx="1.5" />
        <rect x="278" y="138" width="6" height="10" rx="1.5" />
        <rect x="264" y="158" width="6" height="10" rx="1.5" />
        <rect x="362" y="108" width="7" height="12" rx="1.5" />
        <rect x="378" y="108" width="7" height="12" rx="1.5" />
        <rect x="396" y="108" width="7" height="12" rx="1.5" />
        <rect x="362" y="130" width="7" height="12" rx="1.5" />
        <rect x="396" y="130" width="7" height="12" rx="1.5" />
        <rect x="502" y="124" width="6" height="11" rx="1.5" />
        <rect x="518" y="124" width="6" height="11" rx="1.5" />
        <rect x="614" y="152" width="6" height="10" rx="1.5" />
        <rect x="630" y="152" width="6" height="10" rx="1.5" />
      </g>
    </svg>
  );
}
