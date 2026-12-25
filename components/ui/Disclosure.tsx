import type { ReactNode } from "react";
import { cx } from "./cx";

type DisclosureProps = { question: string; /** A short count or hint beside the question. */ note?: string; children: ReactNode; className?: string; open?: boolean };

/** One question. Native details, so it opens without scripts and page search finds it. */
export function Disclosure({ question, note, children, className, open }: DisclosureProps) {
  return (
    <details className={cx("disclosure", className)} open={open}>
      <summary>
        <h3>{question}</h3>
        {note && <span className="ml-auto shrink-0 text-small text-fg-muted">{note}</span>}
        <svg className="disclosure-mark" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="var(--panel)" stroke="var(--line)" strokeWidth="3" />
          <path d="M20 12v16M12 20h16" stroke="var(--fg)" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </summary>
      <div className="disclosure-body">{children}</div>
    </details>
  );
}
