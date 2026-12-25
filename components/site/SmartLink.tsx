import Link from "next/link";
import type { ComponentProps } from "react";

type SmartLinkProps = Omit<ComponentProps<"a">, "href"> & {
  href: string;
  /** Outside links only: open them in a new tab, and say so to screen readers. */
  newTab?: boolean;
};

/** Client navigation inside the site, a plain anchor for everything else. */
export function SmartLink({ href, newTab, children, ...props }: SmartLinkProps) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...props} {...(newTab && { target: "_blank", rel: "noopener" })}>
      {children}
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
