export type BackdropVariant =
  | "dashboard"
  | "learning"
  | "assets"
  | "tools"
  | "advisor"
  | "deal-check"
  | "community"
  | "auth";

export function TerraformBackdrop({
  variant = "dashboard",
  className = "",
}: {
  variant?: BackdropVariant;
  className?: string;
}) {
  return (
    <div
      className={`tf-backdrop tf-backdrop-${variant} ${className}`.trim()}
      aria-hidden="true"
    >
      <span className="tf-orb tf-orb-forest" />
      <span className="tf-orb tf-orb-brass" />
      <span className="tf-orb tf-orb-terracotta" />

      {variant === "dashboard" && (
        <svg className="tf-motif" viewBox="0 0 420 220" fill="none">
          <path
            d="M20 190 C90 165, 140 130, 210 110 C285 88, 330 48, 405 24"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M20 212 C105 188, 165 162, 235 142 C305 122, 352 88, 405 64"
            stroke="var(--brand-brass)"
            strokeOpacity="0.32"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          <circle cx="210" cy="110" r="6" fill="var(--brand-brass)" fillOpacity="0.7" className="tf-float-slow" />
          <circle cx="315" cy="70" r="4.5" fill="var(--brand-mist-sage)" fillOpacity="0.65" className="tf-float-mid" />
          <circle cx="135" cy="146" r="4" fill="var(--brand-terracotta)" fillOpacity="0.65" className="tf-float-fast" />
          <rect
            x="275"
            y="112"
            width="48"
            height="48"
            rx="10"
            stroke="currentColor"
            strokeOpacity="0.14"
            transform="rotate(14 275 112)"
            className="tf-float-slow"
          />
          <circle
            cx="358"
            cy="148"
            r="34"
            stroke="var(--brand-brass)"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          <circle
            cx="358"
            cy="148"
            r="22"
            stroke="currentColor"
            strokeOpacity="0.14"
          />
        </svg>
      )}

      {variant === "learning" && (
        <svg className="tf-motif" viewBox="0 0 380 200" fill="none">
          <path d="M55 150 L150 55 L245 115 L335 35" stroke="var(--brand-brass)" strokeOpacity="0.38" strokeWidth="2" />
          <circle cx="150" cy="55" r="7" fill="var(--brand-brass)" fillOpacity="0.72" className="tf-float-mid" />
          <circle cx="245" cy="115" r="5" fill="var(--brand-mist-sage)" fillOpacity="0.7" className="tf-float-slow" />
          <rect x="255" y="42" width="66" height="84" rx="10" stroke="currentColor" strokeOpacity="0.18" transform="rotate(8 255 42)" className="tf-float-slow" />
          <rect x="272" y="58" width="66" height="84" rx="10" stroke="var(--brand-sand)" strokeOpacity="0.26" transform="rotate(16 272 58)" />
        </svg>
      )}

      {variant === "assets" && (
        <svg className="tf-motif" viewBox="0 0 380 200" fill="none">
          {/* Architectural real-estate blocks + gold geometric coin */}
          <rect x="220" y="70" width="44" height="120" rx="4" stroke="currentColor" strokeOpacity="0.18" />
          <rect x="272" y="38" width="52" height="152" rx="4" stroke="var(--brand-sand)" strokeOpacity="0.25" />
          <rect x="332" y="96" width="32" height="94" rx="4" stroke="currentColor" strokeOpacity="0.14" />
          <circle cx="132" cy="82" r="32" stroke="var(--brand-brass)" strokeOpacity="0.4" strokeWidth="2" className="tf-float-slow" />
          <circle cx="132" cy="82" r="20" stroke="var(--brand-brass)" strokeOpacity="0.28" />
          <path d="M40 162 L96 122 L152 140 L210 92" stroke="var(--brand-terracotta)" strokeOpacity="0.42" strokeWidth="2" />
        </svg>
      )}

      {variant === "tools" && (
        <svg className="tf-motif" viewBox="0 0 380 200" fill="none">
          <rect x="215" y="110" width="20" height="65" rx="4" fill="currentColor" fillOpacity="0.14" />
          <rect x="247" y="84" width="20" height="91" rx="4" fill="var(--brand-mist-sage)" fillOpacity="0.24" />
          <rect x="279" y="56" width="20" height="119" rx="4" fill="var(--brand-brass)" fillOpacity="0.34" className="tf-float-slow" />
          <rect x="311" y="34" width="20" height="141" rx="4" fill="currentColor" fillOpacity="0.18" />
          <circle cx="160" cy="68" r="26" stroke="var(--brand-terracotta)" strokeOpacity="0.32" strokeWidth="2" strokeDasharray="5 5" className="tf-float-mid" />
        </svg>
      )}

      {variant === "advisor" && (
        <svg className="tf-motif" viewBox="0 0 380 200" fill="none">
          <line x1="120" y1="60" x2="210" y2="115" stroke="var(--brand-brass)" strokeOpacity="0.34" />
          <line x1="210" y1="115" x2="310" y2="62" stroke="currentColor" strokeOpacity="0.22" />
          <line x1="210" y1="115" x2="290" y2="165" stroke="var(--brand-sand)" strokeOpacity="0.28" />
          <circle cx="120" cy="60" r="8" fill="var(--brand-mist-sage)" fillOpacity="0.65" className="tf-float-fast" />
          <circle cx="210" cy="115" r="14" stroke="var(--brand-brass)" strokeOpacity="0.55" strokeWidth="2" className="tf-float-slow" />
          <circle cx="310" cy="62" r="9" fill="var(--brand-brass)" fillOpacity="0.55" className="tf-float-mid" />
          <circle cx="290" cy="165" r="6" fill="var(--brand-terracotta)" fillOpacity="0.65" className="tf-float-fast" />
        </svg>
      )}

      {variant === "deal-check" && (
        <svg className="tf-motif" viewBox="0 0 380 200" fill="none">
          <path
            d="M275 30 L345 56 V112 C345 148 315 174 275 188 C235 174 205 148 205 112 V56 L275 30Z"
            stroke="var(--brand-brass)"
            strokeOpacity="0.38"
            strokeWidth="2"
            className="tf-float-slow"
          />
          <path
            d="M254 110 L270 126 L300 92"
            stroke="var(--brand-mist-sage)"
            strokeOpacity="0.55"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {(variant === "community" || variant === "auth") && (
        <svg className="tf-motif" viewBox="0 0 400 260" fill="none">
          <circle cx="280" cy="110" r="78" stroke="var(--brand-sage)" strokeOpacity="0.2" strokeWidth="1.5" />
          <circle cx="280" cy="110" r="48" stroke="var(--brand-brass)" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="4 6" className="tf-float-slow" />
          <circle cx="155" cy="180" r="42" stroke="var(--brand-terracotta)" strokeOpacity="0.22" strokeWidth="1.5" className="tf-float-mid" />
          <circle cx="318" cy="68" r="6" fill="var(--brand-brass)" fillOpacity="0.58" />
          <circle cx="236" cy="144" r="5" fill="var(--brand-forest)" fillOpacity="0.4" />
        </svg>
      )}
    </div>
  );
}
