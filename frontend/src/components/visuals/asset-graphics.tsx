export type AssetClassCode =
  | "real_estate"
  | "automobiles"
  | "gold"
  | "luxury_goods"
  | "stocks"
  | "mutual_funds"
  | "cryptocurrency";

const accentVarFor: Record<AssetClassCode, string> = {
  real_estate: "var(--asset-real-estate)",
  automobiles: "var(--asset-automobiles)",
  gold: "var(--asset-gold)",
  luxury_goods: "var(--asset-luxury)",
  stocks: "var(--asset-stocks)",
  mutual_funds: "var(--asset-mutual-funds)",
  cryptocurrency: "var(--asset-crypto)",
};

export function AssetClassGraphic({
  code,
  size = 28,
  className = "",
}: {
  code: string;
  size?: number;
  className?: string;
}) {
  const safeCode = (
    code in accentVarFor ? code : "stocks"
  ) as AssetClassCode;
  const color = accentVarFor[safeCode];

  return (
    <span
      className={`tf-asset-graphic ${className}`.trim()}
      style={{ color }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {safeCode === "real_estate" && (
          <>
            <path d="M5 30H31" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="8" y="13" width="10" height="17" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
            <rect x="20" y="7" width="8" height="23" rx="1.5" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.14" />
            <path d="M11 18H15M11 22H15M23 12H25M23 16H25M23 20H25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </>
        )}
        {safeCode === "automobiles" && (
          <>
            <path
              d="M5 22L8 14.5C8.7 13 10.2 12 11.9 12H22.5C24.1 12 25.6 12.8 26.4 14.2L29.5 19.5C30.4 20 31 21 31 22V24.5H5V22Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
              fill="currentColor"
              fillOpacity="0.12"
            />
            <circle cx="11.5" cy="25" r="3.2" fill="var(--surface)" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="24.5" cy="25" r="3.2" fill="var(--surface)" stroke="currentColor" strokeWidth="1.8" />
            <path d="M10.5 17H25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </>
        )}
        {safeCode === "gold" && (
          <>
            <circle cx="18" cy="18" r="12.5" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.12" />
            <circle cx="18" cy="18" r="8.2" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 2.5" />
            <path d="M18 12.5L22.5 18L18 23.5L13.5 18L18 12.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </>
        )}
        {safeCode === "luxury_goods" && (
          <>
            <path
              d="M11 8H25L30.5 15L18 29.5L5.5 15L11 8Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
              fill="currentColor"
              fillOpacity="0.12"
            />
            <path d="M5.5 15H30.5M12 15L18 29.5L24 15M11 8L12 15M25 8L24 15" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          </>
        )}
        {safeCode === "stocks" && (
          <>
            <path d="M5 29H31" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
            <path
              d="M6.5 23.5L13.5 17L19 20.5L29.5 9.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M23.5 9.5H29.5V15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="13.5" cy="17" r="2.2" fill="currentColor" />
            <circle cx="19" cy="20.5" r="2.2" fill="currentColor" />
          </>
        )}
        {safeCode === "mutual_funds" && (
          <>
            <circle cx="18" cy="18" r="12" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.08" />
            <path d="M18 6V18L28.4 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M18 18L9.6 26.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
            <circle cx="18" cy="18" r="3" fill="currentColor" />
          </>
        )}
        {safeCode === "cryptocurrency" && (
          <>
            <path
              d="M18 5.5L28.8 11.7V24.3L18 30.5L7.2 24.3V11.7L18 5.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
              fill="currentColor"
              fillOpacity="0.1"
            />
            <path d="M18 12V24M12.5 15L18 18L23.5 15M12.5 21L18 18L23.5 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="18" cy="5.5" r="2" fill="currentColor" />
            <circle cx="28.8" cy="24.3" r="2" fill="currentColor" />
            <circle cx="7.2" cy="24.3" r="2" fill="currentColor" />
          </>
        )}
      </svg>
    </span>
  );
}
