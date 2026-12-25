import { TIMELINE, TIMELINE_TITLE } from "@/content/story";
import styles from "./story.module.css";

export function Timeline() {
  return (
    <>
      <h2 id="release-timeline-title">{TIMELINE_TITLE}</h2>
      <div className={styles.route}>
        {/* From 64rem: high points pass under the entries above the line, low points over the ones below. */}
        <svg className={styles.path} viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-400 110C-250 150-120 40 0 40S100 120 200 120 300 40 400 40 500 120 600 120 700 40 800 40C900 40 900 135 1000 135 1070 135 1080 120 1120 80" />
        </svg>
        <ol className={styles.entries}>
          {TIMELINE.map(({ date, milestone, description }) => (
            <li key={milestone}>
              <svg className={styles.bend} viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M20 0C38 30 38 70 20 100" />
              </svg>
              <p className="text-small font-bold">{date}</p>
              <h3 className="mt-1 text-wrap">{milestone}</h3>
              <p className="mt-2">{description}</p>
            </li>
          ))}
        </ol>
        <svg className={styles.plane} viewBox="0 0 100 80" aria-hidden="true">
          <path d="M4 34 96 5 48 75 37 51z" />
          <path d="M96 5 37 51l-2 22 13-13" />
        </svg>
      </div>
    </>
  );
}
