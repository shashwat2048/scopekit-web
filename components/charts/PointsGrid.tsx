import type { CSSProperties } from "react";
import type { PassCount, PointsCheck, Side } from "@/content/benchmarks";
import { of } from "./format";

type Labels = Record<Side, string>;
const sides: Side[] = ["without", "with"];

/** The two totals. They double as the column heads of the grid below. */
export function PointsTotals({ totals, labels }: { totals: Record<Side, PassCount>; labels: Labels }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 lg:gap-x-10">
      {sides.map((side) => (
        <div key={side} className="flex flex-col-reverse gap-1">
          <dt className="flex items-center gap-2 leading-tight">{labels[side]}</dt>
          <dd className="display whitespace-nowrap text-[length:clamp(2rem,1rem+4vw,4.5rem)] leading-none">{of(totals[side])}</dd>
        </div>
      ))}
    </dl>
  );
}

function Seven({ side, count, screen }: { side: Side; count: PassCount; screen: PassCount }) {
  return (
    <div
      className="chart-seven"
      aria-hidden="true"
      data-tip={`${of(count)} sessions caught it`}
      data-note={side === "without" ? `Earlier trial run: ${of(screen)}` : undefined}
    >
      {Array.from({ length: count.total }, (_, at) => (
        <span key={at} className="chart-cell">
          {at < count.passed ? (
            <span
              className="chart-grow"
              style={{ "--i": at, backgroundColor: `var(--chart-${side})` } as CSSProperties}
            />
          ) : (
            <svg viewBox="0 0 32 32">
              <path d="M9 9l14 14M23 9 9 23" stroke={side === "without" ? "var(--chart-without)" : "var(--fg)"} strokeWidth="5" strokeLinecap="round" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}

/** Five bugs by two sides. A caught bug is a filled square, a missed one is a cross. */
export function PointsGrid({ checks, labels }: { checks: PointsCheck[]; labels: Labels }) {
  return (
    <ol>
      {checks.map((check) => (
        <li key={check.id} className="grid-page items-center border-t-2 border-line py-7">
          <div className="flex flex-col gap-2 lg:col-span-5">
            <h4>{check.title}</h4>
            <p className="max-w-[30rem] text-small text-fg-muted">{check.what}</p>
          </div>
          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:col-span-7 lg:gap-x-10">
            {sides.map((side) => {
              const missed = check[side].total - check[side].passed;
              return (
                <div key={side} className="flex flex-col gap-2">
                  <p className="font-bold leading-tight lg:sr-only">{labels[side]}</p>
                  <p className="flex items-baseline justify-between gap-3">
                    <span className="display text-heading">{of(check[side])}</span>
                    <span className="text-small font-bold">{missed ? `${missed} missed` : "None missed"}</span>
                  </p>
                  <Seven side={side} count={check[side]} screen={check.screen} />
                </div>
              );
            })}
          </div>
        </li>
      ))}
    </ol>
  );
}
