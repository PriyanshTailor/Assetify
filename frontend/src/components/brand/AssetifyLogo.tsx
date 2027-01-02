import { cn } from "@/lib/utils";

export type AssetifyLogoVariant = "horizontal" | "symbol" | "compact";
export type AssetifyLogoSize = "sm" | "md" | "lg";
export type AssetifyLogoTone = "auto" | "light" | "dark";

export function AssetifyLogo({
  className,
  variant = "horizontal",
  size = "md",
  tone = "auto",
  descriptor = true,
  label = "ASSETIFY",
}: {
  className?: string;
  variant?: AssetifyLogoVariant;
  size?: AssetifyLogoSize;
  tone?: AssetifyLogoTone;
  descriptor?: boolean;
  label?: string;
}) {
  const symbolOnly = variant !== "horizontal";

  return (
    <span
      className={cn(
        "assetify-logo",
        `assetify-logo-${variant}`,
        `assetify-logo-${size}`,
        `assetify-logo-tone-${tone}`,
        className,
      )}
    >
      <svg
        aria-hidden={symbolOnly ? undefined : true}
        aria-label={symbolOnly ? label : undefined}
        className="assetify-logo-symbol"
        role={symbolOnly ? "img" : undefined}
        viewBox="0 0 48 48"
        xmlns="http://www.w3.org/2000/svg"
      >
        {symbolOnly && <title>{label} logo</title>}
        <rect
          className="assetify-logo-shield"
          x="2.5"
          y="2.5"
          width="43"
          height="43"
          rx="11.5"
        />
        {/* Tallest Brass ascending arch (back/right) */}
        <path
          fill="#C49A58"
          d="M27.5 21.5C27.5 15.2 31.8 11 36.8 11v26h-9.3V21.5Z"
        />
        {/* Middle Sage arch */}
        <path
          fill="#74866A"
          stroke="var(--logo-shield, #244638)"
          strokeWidth="1.6"
          strokeLinejoin="round"
          d="M19.5 25.5c0-4.4 3.4-7.8 7.6-7.8s7.6 3.4 7.6 7.8V37H19.5V25.5Z"
        />
        {/* Front Cream arch */}
        <path
          className="assetify-logo-letter"
          stroke="var(--logo-shield, #244638)"
          strokeWidth="1.6"
          strokeLinejoin="round"
          d="M11.2 30.8c0-3.4 2.7-6 6-6h3.2V37h-9.2v-6.2Z"
        />
      </svg>
      {!symbolOnly && (
        <span className="assetify-logo-wordmark">
          <strong>{label}</strong>
          {descriptor && <small>The Art of Understanding Assets</small>}
        </span>
      )}
    </span>
  );
}
