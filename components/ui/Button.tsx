import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

type Look = {
  variant?: "solid" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
};

type AsLink = Look & { href: string } & Omit<ComponentProps<"a">, "href" | keyof Look>;
type AsButton = Look & { href?: undefined; busy?: boolean } & Omit<ComponentProps<"button">, keyof Look>;

export function Button({ variant = "solid", size = "md", className, children, ...props }: AsLink | AsButton) {
  const names = cx("key", `key-${variant}`, size !== "md" && `key-${size}`, className);

  if (props.href !== undefined) {
    const face = <span className="key-face">{children}</span>;
    return /^(https?:|mailto:)/.test(props.href) ? (
      <a {...props} className={names}>
        {face}
      </a>
    ) : (
      <Link {...props} className={names}>
        {face}
      </Link>
    );
  }

  const { busy, type = "button", onClick, ...rest } = props;
  // A busy button keeps its focus but does nothing, so a second press cannot repeat the work.
  return (
    <button
      {...rest}
      type={busy ? "button" : type}
      className={names}
      aria-busy={busy || undefined}
      onClick={busy ? undefined : onClick}
    >
      <span className="key-face">
        {busy && <span className="key-spinner keep-motion" aria-hidden="true" />}
        {children}
      </span>
    </button>
  );
}
