// The benchmark story in words, joined to figures that scripts/build-benchmarks.mjs computes.
// The JSON holds every session. Import this file in Server Components and pass charts only
// the rows they need.
import data from "./benchmarks.generated.json";
import { BUGS, type Bug } from "./bugs";

const REPO = "https://github.com/shashwat2048/scopekit/blob/v2.1.2/benchmarks";

export type Side = "without" | "with";

export type Session = {
  side: Side;
  model: string;
  task: string;
  rep: number;
  relatedPassed: number;
  relatedTotal: number;
  costUsd: number;
  seconds: number;
};

/** helped: met our threshold. unclear: a gap that could be chance. none: no benefit found. */
export type Verdict = "helped" | "unclear" | "none";

type RoundCopy = {
  id: string;
  round: string;
  title: string;
  model: string;
  withoutLabel: string;
  withLabel: string;
  verdict: Verdict;
  verdictText: string;
  caveat: string;
};

export type Round = RoundCopy & {
  sessionsPerArm: number;
  withoutPercent: number;
  withPercent: number;
  points: number;
  p: number;
  /** Ready to print after "p", such as "<0.001" or "=0.74". */
  pLabel: string;
  costChangePercent: number;
  sessions: Session[];
};

/** Haiku is the small, fast Claude model and Opus the large one. The page says so once. */
const HAIKU = "Haiku 5.5";
const OPUS = "Opus 5.6";
const PLAIN = "Plain Claude Code";

const MAIN: RoundCopy[] = [
  {
    id: "r4",
    round: "Round 4",
    title: "The 2.1.2 rule on points transfer",
    model: HAIKU,
    withoutLabel: PLAIN,
    withLabel: "2.1.2 rule",
    verdict: "helped",
    verdictText: "34 of 35 caught, against none.",
    caveat: "One task, kept because plain sessions did badly on it in a trial run. My plan needed two such tasks and said to stop. I ran it anyway and recorded the exception, so it carries less weight.",
  },
  {
    id: "r3",
    round: "Round 3",
    title: "The 2.1.2 rule on a new app",
    model: HAIKU,
    withoutLabel: PLAIN,
    withLabel: "2.1.2 rule",
    verdict: "unclear",
    verdictText: "Missed my threshold.",
    caveat: "Plain sessions already caught 88 percent, so there was little left to gain. The app's own documents described most of the traps.",
  },
  {
    id: "r2-checklist-haiku",
    round: "Round 2",
    title: "The checklist on its own",
    model: HAIKU,
    withoutLabel: PLAIN,
    withLabel: "Checklist",
    verdict: "helped",
    verdictText: "Every related failure caught.",
    caveat: "Designed after I saw round 1, on tasks I had already used. I treated it as a lead to confirm.",
  },
  {
    id: "r2-checklist-opus",
    round: "Round 2",
    title: "The checklist on a bigger model",
    model: OPUS,
    withoutLabel: PLAIN,
    withLabel: "Checklist",
    verdict: "helped",
    verdictText: "Every related failure caught, from a tiny sample.",
    caveat: "Three sessions on each side, on one task.",
  },
  {
    id: "r2-note-haiku",
    round: "Round 2",
    title: "The long version of the advice",
    model: HAIKU,
    withoutLabel: PLAIN,
    withLabel: "Full risk note",
    verdict: "unclear",
    verdictText: "Better, but too close to call.",
    caveat: "More text did less than four short checks.",
  },
  {
    id: "fullstack",
    round: "Extra",
    title: "The old rule on a full-stack task",
    model: "Sonnet 5.6",
    withoutLabel: PLAIN,
    withLabel: "2.1.1 rule",
    verdict: "none",
    verdictText: "No clear difference.",
    caveat: "Exploratory, with four sessions on each side.",
  },
  {
    id: "r1",
    round: "Round 1",
    title: "The old rule, 2.1.1",
    model: `${HAIKU} and ${OPUS}`,
    withoutLabel: PLAIN,
    withLabel: "2.1.1 rule",
    verdict: "none",
    verdictText: "No benefit. It did slightly worse, and the gap could be chance.",
    caveat: "The old rule told agents to run a command to see the checks. No session ran it.",
  },
];

const OTHER: RoundCopy[] = [
  {
    id: "r3-typo",
    round: "Round 3",
    title: "A one-word typo",
    model: HAIKU,
    withoutLabel: PLAIN,
    withLabel: "2.1.2 rule",
    verdict: "none",
    verdictText: "Nothing to catch, nothing broken.",
    caveat: "A check that simple work is left alone. Five sessions on each side.",
  },
  {
    id: "r1-vs-210",
    round: "Round 1",
    title: "2.1.1 against 2.1.0",
    model: HAIKU,
    withoutLabel: "2.1.0 rule",
    withLabel: "2.1.1 rule",
    verdict: "none",
    verdictText: "No clear difference.",
    caveat: "Both sides had ScopeKit.",
  },
  {
    id: "r1-vs-131",
    round: "Round 1",
    title: "2.1.1 against 1.3.1",
    model: HAIKU,
    withoutLabel: "1.3.1 project install",
    withLabel: "2.1.1 rule",
    verdict: "none",
    verdictText: "The older version scored higher. The gap could be chance.",
    caveat: "Both sides had ScopeKit.",
  },
];

function join(copy: RoundCopy): Round {
  const found = data.comparisons.find((c) => c.id === copy.id);
  if (!found) throw new Error(`No figures for ${copy.id}. Run scripts/build-benchmarks.mjs.`);
  const p = found.p;
  return {
    ...copy,
    sessionsPerArm: found.sessionsPerArm,
    withoutPercent: found.withoutPercent,
    withPercent: found.withPercent,
    points: found.points,
    p,
    pLabel: p < 0.001 ? "<0.001" : p < 0.05 ? `=${p.toFixed(3)}` : `=${p.toFixed(2)}`,
    costChangePercent: found.costChangePercent,
    sessions: found.sessions as Session[],
  };
}

/** The seven comparisons in the published table, newest first. */
const ROUNDS: Round[] = MAIN.map(join);

/** The 2.1.2 rule, and the same four checks on their own. 2.1.3 rewords the second check and 2.1.4 narrows when the checks apply. */
const CURRENT = ["r4", "r3", "r2-checklist-haiku", "r2-checklist-opus"];
export const CHECKLIST_ROUNDS = ROUNDS.filter((round) => CURRENT.includes(round.id));
/** Older versions of ScopeKit, and wording we did not keep. */
export const EARLIER_ROUNDS = ROUNDS.filter((round) => !CURRENT.includes(round.id));

/** The typo control and the comparisons with older ScopeKit versions. */
export const OTHER_COMPARISONS: Round[] = OTHER.map(join);

export type PassCount = { passed: number; total: number };
export type PointsCheck = Bug & Record<Side | "screen", PassCount>;

/** The points-transfer task. `screen` is the earlier trial run without the rule. */
export const POINTS_TASK = {
  without: data.points.without,
  with: data.points.with,
  screen: data.points.screen,
  checks: BUGS.map((bug): PointsCheck => {
    const found = data.points.checks.find((c) => c.test === bug.test);
    if (!found) throw new Error(`No figures for ${bug.test}. Run scripts/build-benchmarks.mjs.`);
    return { ...bug, without: found.without, with: found.with, screen: found.screen };
  }),
};

export const SUMMARY = data.summary;

export type PilotPair = (typeof data.pilot.pairRows)[number];

const { pairRows, ...pilotFigures } = data.pilot;

export const PILOT = {
  ...pilotFigures,
  rows: pairRows as PilotPair[],
  title: "Where ScopeKit did not help",
  body: "In version 1.3.0 I ran 77 matched pairs of sessions, one with ScopeKit installed and one without. Both sides solved the same 74. ScopeKit cost more in 57 pairs and took longer in 51.",
  lesson: "It added work and changed nothing about the outcome. That result is why version 2 exists.",
  caveat: "One test service, one client, three models, one to three sessions per task and model. It tested the project install of 1.3.0, not today's rule.",
  source: { label: "Read the 1.3.0 report", href: `${REPO}/agent_ab/results/final.md` },
};

export const BENCHMARK_PAGE = {
  title: "From 0 of 35 to 34 of 35",
  intro:
    "I ran the same bug reports through Claude Code with and without ScopeKit, then graded the code with hidden tests. With the rule, the agent went looking for bugs nobody had reported.",
  scope:
    "163 sessions on 24 December 2026, on small test apps I wrote myself. Every session fixed the bug it was asked to fix. The figures below are the related failures nobody mentioned.",
  points: {
    title: "One bug report, five more bugs",
    body: "Each cell is one hidden test over seven sessions. The one miss with the rule was two sends running at the same moment.",
    screenNote:
      "Three earlier trial sessions without the rule caught 2 of 15 on this task. I used them to choose the task and kept them out of the comparison.",
  },
  rounds: {
    title: "97 to 100 percent, every round",
    lead: "That's how many related failures the agent caught with the 2.1.2 checklist, newest round first. Without it, the same agent caught 0 to 88 percent.",
    body: "A round counts as a clear win only with at least 20 points more related failures caught, p below 0.05, and no harm to the requested fix.",
    pExplainer: "p is the chance of seeing a gap this large if the rule did nothing. Smaller is stronger. Haiku is Claude's small, fast model and Opus its large one.",
  },
  earlier: {
    title: "Earlier versions",
    body: "Versions 1.3.0 and 2.1.1 showed no benefit. What I learned from them became the 2.1.2 checklist. Version 2.1.3 makes its second check safer for databases such as PostgreSQL, and 2.1.4 runs the checks only on changes to things like money, stock and bookings.",
    action: { label: "Read how it got here", href: "/story" },
  },
  otherTitle: "Smaller comparisons",
  commands: {
    title: "Nothing to remember",
    body: "No session needed to run a ScopeKit command. The checks work because they're already in front of the agent when it starts.",
  },
  links: [
    { label: "Method and results", href: `${REPO}/aware_ab/README.md` },
    { label: "Generated report", href: `${REPO}/aware_ab/report.txt` },
    { label: "Every session record", href: `${REPO}/aware_ab/results.jsonl` },
    { label: "The hidden tests", href: "https://github.com/shashwat2048/scopekit/tree/v2.1.2/benchmarks/aware_ab/hidden" },
  ],
};

export const LIMITS = {
  title: "How I tested, and the limits",
  items: [
    "I wrote the rule, the test apps and the hidden tests myself.",
    "The apps are three small Python projects. I haven't shown a benefit in large codebases or on ordinary bugs.",
    "Only Claude Code was tested. Cursor, Codex and the rest are unmeasured.",
    "Most of the evidence for the checklist comes from one model, Haiku 5.5.",
    "Rounds 2 to 4 were designed after earlier results were known.",
    "The rule names the same broad kinds of failure that the tests look for, because those are the ones it's meant to catch.",
    "The 27 workflows and the repository commands were not what helped. Their effect is unmeasured.",
  ],
};
