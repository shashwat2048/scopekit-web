import type { ComponentProps } from "react";
import { cx } from "./cx";

type BubbleProps = ComponentProps<"p"> & { tail?: "left" | "right" | "none" };

/** Something the agent or the cat says out loud. */
export function Bubble({ tail = "left", className, children, ...props }: BubbleProps) {
  return (
    <p className={cx("bubble", className)} {...props}>
      {children}
      {tail !== "none" && (
        <svg className="bubble-tail" data-tail={tail} viewBox="0 0 28 22" aria-hidden="true">
          <path d="M2 -1C3 8 2 15 -4 21 9 20 20 13 24 -1" />
        </svg>
      )}
    </p>
  );
}
