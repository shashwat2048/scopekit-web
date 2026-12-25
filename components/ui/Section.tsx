import type { ComponentProps, CSSProperties } from "react";
import { cx } from "./cx";

export type Ground = "lime" | "ink" | "cream" | "orange" | "gold";
export type Edge = "flat" | "ears" | "lens" | "fold";

// Literal names, so nothing that scans the source for classes misses them.
const grounds: Record<Ground, string> = {
  lime: "on-lime",
  ink: "on-ink",
  cream: "on-cream",
  orange: "on-orange",
  gold: "on-gold",
};

type SectionProps = Omit<ComponentProps<"section">, "id"> & {
  id: string;
  ground: Ground;
  /** The shape on the top edge, drawn over the section above. */
  edge?: Edge;
  /** Where the ears sit, as a CSS length or percentage from the left. */
  edgeAt?: string;
};

export function Section({ id, ground, edge = "flat", edgeAt, className, style, children, ...props }: SectionProps) {
  return (
    <section
      id={id}
      className={cx("section", grounds[ground], className)}
      style={edgeAt ? ({ ...style, "--edge-x": edgeAt } as CSSProperties) : style}
      {...props}
    >
      {edge === "ears" && (
        <svg className="edge edge-ears" viewBox="-2 -2 204 74" aria-hidden="true">
          <path d="M0 72C4 46 8 24 16 7c3-7 9-8 15-4 17 11 33 27 45 45 16-4 32-4 48 0C136 30 152 14 169 3c6-4 12-3 15 4 8 17 12 39 16 65" />
        </svg>
      )}
      {edge === "lens" && (
        <svg className="edge edge-lens" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
          {/* Starts above the section's own line, so no flat sliver of it shows at the sides. */}
          <path d="M-1 9.3Q50 -8.3 101 9.3V12H-1z" />
        </svg>
      )}
      {edge === "fold" && (
        <svg className="edge edge-fold" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-2 9.5 102 .4V20H-2z" />
        </svg>
      )}
      {children}
    </section>
  );
}
