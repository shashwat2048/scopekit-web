import { CopyButton } from "./CopyButton";
import { cx } from "./cx";

type PromptPanelProps = {
  /** Says what the text is, for example "Paste this into your agent". */
  title: string;
  text: string;
  copyLabel?: string;
  className?: string;
};

/** A long prompt in full, scrollable by keyboard, with the copy key always in view. */
export function PromptPanel({ title, text, copyLabel = "Copy the prompt", className }: PromptPanelProps) {
  return (
    <figure className={cx("prompt panel on-ink", className)}>
      <figcaption className="prompt-bar">
        <span>{title}</span>
        <CopyButton text={text} label={copyLabel} size="sm" />
      </figcaption>
      <pre className="prompt-text" tabIndex={0} role="region" aria-label={title}>
        {text}
      </pre>
    </figure>
  );
}
