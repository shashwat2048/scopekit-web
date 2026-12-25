import type { ComponentProps } from "react";

/** The gold star that dots the i in the wordmark. One per screen: it marks what was found. */
export function Star(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path
        d="M24 3c2 0 3 2 4 6 2 7 4 9 11 11 4 1 6 2 6 4s-2 3-6 4c-7 2-9 4-11 11-1 4-2 6-4 6s-3-2-4-6c-2-7-4-9-11-11-4-1-6-2-6-4s2-3 6-4c7-2 9-4 11-11 1-4 2-6 4-6z"
        fill="var(--gold)"
        stroke="var(--ink)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Three strokes thrown off by the lens when it spots something. */
export function Glint(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 40 60" aria-hidden="true" {...props}>
      <path d="M5 13 21 4M8 30h26M5 47l14 9" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

/** The plane's two speed lines. Story and maker pages only. */
export function SpeedLines(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 120 70" aria-hidden="true" {...props}>
      <path d="M6 34C36 20 70 10 100 8M44 62c20-9 42-17 70-22" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}
