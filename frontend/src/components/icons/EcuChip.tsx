import "./EcuChip.css";

export type EcuChipTone = "neutral" | "ok" | "warn" | "stop";

type EcuChipProps = {
  className?: string;
  /** CSS length for width/height. Defaults to 3.2rem. */
  size?: string | number;
  /** Colours the die, outline and glow. `neutral` is the plain grey package. */
  tone?: EcuChipTone;
  title?: string;
};

export function EcuChip({ className, size = "3.2rem", tone = "neutral", title }: EcuChipProps) {
  const dim = typeof size === "number" ? `${size}px` : size;
  const classes = ["ecu-chip", `is-${tone}`, className].filter(Boolean).join(" ");

  return (
    <svg
      className={classes}
      viewBox="0 0 48 48"
      width={dim}
      height={dim}
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g className="ecu-chip-pins">
        <rect x="1" y="11" width="8" height="4" rx="1.2" />
        <rect x="1" y="19.5" width="8" height="4" rx="1.2" />
        <rect x="1" y="28" width="8" height="4" rx="1.2" />
        <rect x="1" y="36.5" width="8" height="4" rx="1.2" />
        <rect x="39" y="11" width="8" height="4" rx="1.2" />
        <rect x="39" y="19.5" width="8" height="4" rx="1.2" />
        <rect x="39" y="28" width="8" height="4" rx="1.2" />
        <rect x="39" y="36.5" width="8" height="4" rx="1.2" />
      </g>
      <rect className="ecu-chip-body" x="9" y="6" width="30" height="39" rx="4" />
      <path className="ecu-chip-notch" d="M20 6a4 4 0 0 0 8 0" />
      <rect className="ecu-chip-die" x="16.5" y="18" width="15" height="15" rx="2" />
      <circle className="ecu-chip-pin1" cx="13.5" cy="41" r="1.5" />
    </svg>
  );
}
