import { cx } from "./cx";

/** An h2 that starts out of focus until a lens crosses it. Scroll driven, CSS only. One per site. */
export function FocusHeading({ children, className }: { children: string; className?: string }) {
  return (
    <h2 className={cx("focus", className)}>
      <span className="focus-sharp">{children}</span>
      <span className="focus-blur" data-text={children} aria-hidden="true" />
      <span className="focus-lens" data-text={children} aria-hidden="true" />
    </h2>
  );
}
