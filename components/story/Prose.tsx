import { SmartLink } from "@/components/site/SmartLink";
import { cx } from "@/components/ui";
import type { RichText, StoryBlock } from "@/content/story";
import styles from "./story.module.css";

export const plain = (text: RichText) => text.map((part) => (typeof part === "string" ? part : part.text)).join("");

export function Rich({ text }: { text: RichText }) {
  return text.map((part, index) => {
    if (typeof part === "string") return part;
    const words = part.strong ? <strong>{part.text}</strong> : part.em ? <em>{part.text}</em> : part.text;
    return part.href ? (
      <SmartLink key={index} className="link" href={part.href}>
        {words}
      </SmartLink>
    ) : (
      <span key={index}>{words}</span>
    );
  });
}

/** Paragraphs and lists in the reading size. Tables and other loud parts are laid out by the page. */
export function Prose({ blocks, className }: { blocks: StoryBlock[]; className?: string }) {
  if (!blocks.length) return null;
  return (
    <div className={cx(styles.prose, className)}>
      {blocks.map((block, index) => {
        if (block.type === "paragraph") {
          return (
            <p key={index}>
              <Rich text={block.text} />
            </p>
          );
        }
        if (block.type === "list") {
          const List = block.ordered ? "ol" : "ul";
          return (
            <List key={index}>
              {block.items.map((item) => (
                <li key={plain(item)}>
                  <Rich text={item} />
                </li>
              ))}
            </List>
          );
        }
        throw new Error(`The story has a ${block.type} that this page does not lay out.`);
      })}
    </div>
  );
}

/** One paragraph of the story on its own, in display type. The words stay as written. */
export function Pull({ block, className }: { block: StoryBlock; className?: string }) {
  if (block.type !== "paragraph") throw new Error("Only a paragraph can stand alone.");
  return (
    <p className={cx("display max-w-none text-balance", styles.pull, className)}>
      <Rich text={block.text} />
    </p>
  );
}
