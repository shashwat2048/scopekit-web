import type { ComponentProps, CSSProperties } from "react";
import { cx } from "./cx";

type StickerProps = ComponentProps<"span"> & {
  colour?: "lime" | "gold" | "orange" | "peach";
  /** Degrees. Keep between -8 and 8. */
  tilt?: number;
};

const fills = { lime: "bg-lime", gold: "bg-gold", orange: "bg-orange", peach: "bg-peach" };

/** Die-cut vinyl with one short true fact on it. Two on a screen at most. */
export function Sticker({ colour = "gold", tilt = -4, className, style, ...props }: StickerProps) {
  return (
    <span
      className={cx("sticker px-4 py-2 font-bold leading-tight", fills[colour], className)}
      style={{ ...style, "--tilt": `${tilt}deg` } as CSSProperties}
      {...props}
    />
  );
}
