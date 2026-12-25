import type { Side, Verdict } from "@/content/benchmarks";

/** Shape and colour both say which side: a diamond without ScopeKit, a circle with it. */
export function SideMark({ side, className }: { side: Side; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {side === "without" ? (
        <path d="M16 2 30 16 16 30 2 16z" fill="var(--chart-without)" stroke="var(--fg)" strokeWidth="3" strokeLinejoin="round" />
      ) : (
        <circle cx="16" cy="16" r="12.5" fill="var(--chart-with)" stroke="var(--fg)" strokeWidth="3" />
      )}
    </svg>
  );
}

const verdicts: Record<Verdict, string> = {
  helped: "M5 17l8 8L27 7",
  unclear: "M4 18c4-8 8-8 12-3s8 5 12-3",
  none: "M7 7l18 18M25 7 7 25",
};

export function VerdictMark({ verdict, className }: { verdict: Verdict; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d={verdicts[verdict]} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
