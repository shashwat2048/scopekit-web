import { cx } from "@/components/ui";
import type { RichText, StoryBlock } from "@/content/story";
import { plain, Rich } from "./Prose";
import styles from "./story.module.css";

/** Rows about price or time keep their words but not the display size. */
const quiet = (label: RichText) => (/\bcost\b|\blonger\b/.test(plain(label)) ? styles.quiet : undefined);
const isWin = (figure: RichText) => figure.some((part) => typeof part !== "string" && part.strong);

type Table = Extract<StoryBlock, { type: "table" }>;

/** The failed benchmark. The outcome rows are as large as the page allows. */
export function LoudTable({ table: { head, rows } }: { table: Table }) {
  return (
    <table className={styles.loud}>
      <thead>
        <tr>
          <th scope="col">{head[1]}</th>
          <th scope="col">{head[0]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, figure]) => (
          <tr key={plain(label)} className={quiet(label)}>
            <td className="display">
              <Rich text={figure} />
            </td>
            <th scope="row">
              <Rich text={label} />
            </th>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The win. The largest figures are the ones the story sets in bold. */
export function EvenTable({ table: { head, rows }, labelledBy }: { table: Table; labelledBy: string }) {
  return (
    <table className={styles.even} aria-labelledby={labelledBy}>
      <thead>
        <tr>
          {head.map((cell) => (
            <th key={cell} scope="col">
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, ...figures]) => (
          <tr key={plain(label)} className={quiet(label)}>
            <th scope="row">
              <Rich text={label} />
            </th>
            {figures.map((figure, index) => (
              <td key={head[index + 1]} className={cx("display", styles.even_figure, isWin(figure) && styles.win)}>
                <Rich text={figure} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
