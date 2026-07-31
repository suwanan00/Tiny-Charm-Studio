// Small, deliberately generic badge icons used to label purchase channels.
// Minimal rounded-square outline style — no fill, no brand colors — so they
// sit quietly under a product photo instead of competing with it. These are
// original badges (not the platforms' official logos); swap in official
// brand assets yourself if you'd prefer, using each platform's press kit.

type IconProps = {
  className?: string;
};

const badgeBase =
  "inline-flex items-center justify-center rounded-md border border-pine text-pine font-mono text-[10px] tracking-wide px-2.5 py-1 bg-transparent";

export function LineBadge({ className }: IconProps) {
  return (
    <span className={`${badgeBase} ${className ?? ""}`} aria-hidden="true">
      LINE
    </span>
  );
}

export function ShopeeBadge({ className }: IconProps) {
  return (
    <span className={`${badgeBase} ${className ?? ""}`} aria-hidden="true">
      SHP
    </span>
  );
}

export function TiktokBadge({ className }: IconProps) {
  return (
    <span className={`${badgeBase} ${className ?? ""}`} aria-hidden="true">
      TT
    </span>
  );
}
