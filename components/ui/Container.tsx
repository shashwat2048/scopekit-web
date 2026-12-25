import type { ComponentProps } from "react";
import { cx } from "./cx";

/** `stage` is for screens built around one huge object. Everything else keeps the page width. */
export function Container({ className, stage, ...props }: ComponentProps<"div"> & { stage?: boolean }) {
  return <div className={cx("container-page", stage && "container-stage", className)} {...props} />;
}
