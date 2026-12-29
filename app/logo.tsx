// The Coact Rehearse logo: a camera whose lens is a gold "C", with a red recording lamp.
// Colors come from the CSS variables in globals.css, so the logo follows the theme.

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      {/* viewfinder hump and shutter button */}
      <rect x="20" y="9" width="22" height="11" rx="3.5" fill="var(--surface)" stroke="var(--accent)" strokeWidth="3" />
      <rect x="47" y="12" width="9" height="6" rx="2" fill="var(--surface)" stroke="var(--accent)" strokeWidth="3" />
      {/* camera body */}
      <rect x="3" y="17" width="58" height="40" rx="9" fill="var(--surface)" stroke="var(--accent)" strokeWidth="3" />
      {/* lens, with a thick gold ring that is open on the right: the C */}
      <circle cx="32" cy="37" r="16" fill="var(--background)" stroke="var(--accent)" strokeWidth="2.5" />
      <path
        d="M40.5 30.83 A10.5 10.5 0 1 0 40.5 43.17"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* recording lamp */}
      <circle cx="12" cy="26" r="3" fill="var(--recording)" />
    </svg>
  );
}

// Mark plus the wordmark, set like a character cue on a script page: COACT, then (rehearse).
export function Logo({ size = "sm" }: { size?: "sm" | "lg" }) {
  const big = size === "lg";
  return (
    <span className={`inline-flex items-center ${big ? "gap-4" : "gap-3"}`}>
      <LogoMark size={big ? 56 : 36} />
      <span aria-hidden="true" className="script-text flex flex-col items-center leading-none">
        <span
          className={`font-bold text-accent ${big ? "text-3xl" : "text-base"}`}
          style={{ letterSpacing: "0.22em", marginRight: "-0.22em" }}
        >
          COACT
        </span>
        <span className={`mt-1 italic text-muted ${big ? "text-base" : "text-[11px]"}`}>(rehearse)</span>
      </span>
      <span className="sr-only">Coact Rehearse</span>
    </span>
  );
}
