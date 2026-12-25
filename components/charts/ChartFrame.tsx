import type { ReactNode } from "react";
import { cx, Disclosure } from "@/components/ui";
import { Plot } from "./Plot";

type ChartFrameProps = {
  title: string;
  /** One line on how to read it. */
  read: ReactNode;
  /** What the chart shows, in a sentence, for people who can't see it. */
  summary: string;
  /** Sits to the right of the title, in columns 6 to 12. */
  aside?: ReactNode;
  table: ReactNode;
  source: { label: string; href: string };
  className?: string;
  children: ReactNode;
};

/** The one frame every chart shares: title, how to read it, plot, the numbers, the source. */
export function ChartFrame({ title, read, summary, aside, table, source, className, children }: ChartFrameProps) {
  return (
    <figure className={className}>
      <div className="grid-page items-end">
        <figcaption className={aside ? "flex flex-col gap-3 lg:col-span-5" : "grid-page items-end gap-y-3 lg:col-span-12"}>
          <h3 className={cx(!aside && "lg:col-span-6")}>{title}</h3>
          <div className={cx("text-fg-muted", !aside && "lg:col-span-5 lg:col-start-8")}>{read}</div>
          <p className="sr-only">{summary}</p>
        </figcaption>
        {aside && <div className="lg:col-span-7">{aside}</div>}
      </div>
      <Plot className="mt-8">{children}</Plot>
      <Disclosure question="Show the numbers" className="mt-10">
        {table}
      </Disclosure>
      <p className="mt-5 text-small">
        Source:{" "}
        <a className="link" href={source.href}>
          {source.label}
        </a>
      </p>
    </figure>
  );
}
