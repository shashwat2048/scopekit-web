import type { ReactNode } from "react";
import { cx } from "@/components/ui";
import type { StorySection } from "@/content/story";
import styles from "./story.module.css";

export function ChapterTitle({ section: { id, number, title }, className }: { section: StorySection; className?: string }) {
  return (
    <h2 id={id} className={className}>
      {number && `${number}. `}
      {title}
    </h2>
  );
}

/** Title in one column, sticky, and the text in the other. `swapped` puts the title on the right. */
export function Chapter({ section, swapped, children }: { section: StorySection; swapped?: boolean; children: ReactNode }) {
  return (
    <div className={cx("grid-page", styles.chapter)}>
      <div className={cx("lg:row-start-1", swapped ? "lg:col-span-5 lg:col-start-8" : "lg:col-span-5")}>
        <ChapterTitle section={section} className={styles.stick} />
      </div>
      <div className={cx("lg:row-start-1", swapped ? "lg:col-span-6 lg:col-start-1" : "lg:col-span-7 lg:col-start-6")}>
        {children}
      </div>
    </div>
  );
}
