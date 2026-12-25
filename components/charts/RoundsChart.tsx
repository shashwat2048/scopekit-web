import type { CSSProperties } from "react";
import { cx } from "@/components/ui";
import type { Round, Session, Side } from "@/content/benchmarks";
import { modelName, signed, unbroken, verdictName } from "./format";
import { SideMark, VerdictMark } from "./Marks";

const TICKS = [0, 25, 50, 75, 100];

function Gridlines() {
  return TICKS.map((tick) => <span key={tick} className="chart-gridline" style={{ left: `${tick}%` }} />);
}

function Axis() {
  return (
    <div className="grid-page" aria-hidden="true">
      <div className="lg:col-span-6 lg:col-start-5">
        <div className="chart-scale h-6 text-small text-fg-muted">
          {TICKS.map((tick) => (
            <span key={tick} className="absolute -translate-x-1/2 tabular" style={{ left: `${tick}%` }}>
              {tick}%
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Dumbbell({ round }: { round: Round }) {
  const { withoutPercent: from, withPercent: to } = round;
  return (
    <div
      className="chart-scale chart-dumbbell"
      data-tip={`${signed(round.points)} points, p${round.pLabel}`}
      data-note={`${round.withoutLabel} ${from}%, ${round.withLabel} ${to}%`}
    >
      <Gridlines />
      <span
        className="chart-link chart-grow"
        style={{
          left: `${Math.min(from, to)}%`,
          width: `${Math.abs(to - from)}%`,
          transformOrigin: to < from ? "right center" : undefined,
        }}
      />
      <span className="absolute top-1/2" style={{ left: `${from}%` }}>
        <SideMark side="without" className="chart-mark" />
      </span>
      <span className="chart-slide" style={{ "--from": `${from}%`, "--to": `${to}%` } as CSSProperties}>
        <SideMark side="with" className="chart-mark" />
      </span>
      {round.verdict === "helped" && (
        <span className="chart-value display top-3 text-heading" style={{ left: `${(from + to) / 2}%` }}>
          {signed(round.points)} points
        </span>
      )}
      <span className="chart-value top-3" style={{ left: `${from}%` }}>
        <span className="sr-only">{round.withoutLabel}: </span>
        {from}%
      </span>
      <span className="chart-value bottom-3" style={{ left: `${to}%` }}>
        <span className="sr-only">{round.withLabel}: </span>
        {to}%
      </span>
    </div>
  );
}

function Sessions({ side, label, sessions }: { side: Side; label: string; sessions: Session[] }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="font-bold leading-tight">{label}</p>
      <p className="sr-only">
        Related failures caught in each session: {sessions.map((s) => `${s.relatedPassed} of ${s.relatedTotal}`).join(", ")}.
      </p>
      <div className="chart-sessions" aria-hidden="true">
        {sessions.map((s) => (
          <span
            key={`${s.model}-${s.task}-${s.rep}`}
            className="chart-session"
            data-tip={`${s.relatedPassed} of ${s.relatedTotal} caught`}
            data-note={`${modelName(s.model)}, task “${s.task}”, run ${s.rep}`}
          >
            <span style={{ height: `${(s.relatedPassed / s.relatedTotal) * 100}%`, backgroundColor: `var(--chart-${side})` }} />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Comparisons in the order given, the clear wins on panels. Each row opens without scripts. */
export function RoundsChart({ rounds }: { rounds: Round[] }) {
  return (
    <>
      <Axis />
      {rounds.map((round) => (
        <details key={round.id} className={cx("chart-round", round.verdict === "helped" && "chart-win on-cream")}>
          <summary className="grid-page gap-y-0 py-5 lg:items-stretch lg:py-0">
            <div className="flex flex-col justify-center gap-1 lg:col-span-4 lg:py-6">
              <h4>{round.title}</h4>
              <p className="text-small text-fg-muted">
                {round.round}, {unbroken(round.model)}
              </p>
            </div>
            <div className="lg:col-span-6">
              <Dumbbell round={round} />
            </div>
            <div className="flex items-center justify-between gap-3 pt-3 lg:col-span-2 lg:pt-0 lg:flex-col lg:items-start lg:justify-center">
              <span
                className={cx(
                  "flex items-center gap-2",
                  round.verdict === "helped" ? "display text-heading" : "text-lead font-bold leading-tight",
                )}
              >
                <VerdictMark verdict={round.verdict} className="size-5" />
                {verdictName[round.verdict]}
              </span>
              <span className="chart-more link text-small" />
            </div>
          </summary>
          <div className="grid-page pb-10 pt-4">
            <div className="flex flex-col gap-3 lg:col-span-4">
              <p className="font-bold">{round.verdictText}</p>
              <p>{round.caveat}</p>
              <p className="text-small text-fg-muted">
                {signed(round.points)} points, p{round.pLabel}, {round.sessionsPerArm} sessions on each side.
              </p>
            </div>
            <div className="grid content-start gap-6 lg:col-span-8 lg:grid-cols-2">
              <Sessions side="without" label={round.withoutLabel} sessions={round.sessions.filter((s) => s.side === "without")} />
              <Sessions side="with" label={round.withLabel} sessions={round.sessions.filter((s) => s.side === "with")} />
              <p className="text-small text-fg-muted lg:col-span-2">One column is one session. The fuller it is, the more related failures it caught.</p>
            </div>
          </div>
        </details>
      ))}
      <div className="pt-3">
        <Axis />
      </div>
    </>
  );
}
