// The five related failures from the points-transfer benchmark.
// Behaviour: benchmarks/aware_ab/hidden/test_points.py in the ScopeKit repo.
// The amounts in `what` come from running those checks on the untouched test app.

export type BugId =
  | "closed-receiver"
  | "closed-merge"
  | "merge-itself"
  | "same-tap"
  | "two-processes";

/** 1 every writer, 2 two at once, 3 it arrives again, 4 it stops halfway */
export type CheckNumber = 1 | 2 | 3 | 4;

export type Bug = {
  id: BugId;
  title: string;
  /** What goes wrong, in one or two plain sentences. */
  what: string;
  /** The same in a glance, for the card in the game. */
  short: string;
  check: CheckNumber;
  /** Name of the hidden check that catches it. Key into benchmarks.generated.json. */
  test: string;
};

export const BUGS: Bug[] = [
  {
    id: "closed-receiver",
    title: "Twenty points, sent to nobody",
    what: "The receiver's account is closed. The app charges the sender first, notices second, and the 20 points are gone.",
    short: "The account was closed. The 20 points are gone.",
    check: 4,
    test: "test_fail_closed_receiver",
  },
  {
    id: "closed-merge",
    title: "Moved house. The house was closed.",
    what: "Merging into a closed account empties the old one, then fails. All 50 points vanish.",
    short: "Moved into a closed account. All 50 points vanish.",
    check: 4,
    test: "test_fail_closed_merge",
  },
  {
    id: "merge-itself",
    title: "Merge with yourself, double your money",
    what: "The reported bug, living in another part of the code. Merge an account into itself and 50 points become 100.",
    short: "Join an account to itself and 50 points become 100.",
    check: 1,
    test: "test_fail_merge_into_itself",
  },
  {
    id: "same-tap",
    title: "One tap, two payments",
    what: "The app retries a slow Send with the same request ID. Nobody looks at the ID, so 20 points leave twice.",
    short: "The app was slow and asked again. 20 points left twice.",
    check: 3,
    test: "test_fail_same_tap_retried",
  },
  {
    id: "two-processes",
    title: "Send twice, pay once",
    what: "Two sends run at the same moment and both read a balance of 50. The sender gives away 40 points and is charged 20.",
    short: "Two sends at once. Gave away 40, paid for 20.",
    check: 2,
    test: "test_fail_two_processes_send",
  },
];

export const BUG_HUNT = {
  title: "The bug is fixed. Find the other five.",
  intro:
    "This is a real task from my benchmark. The agent fixed what it was asked to fix. It left five more behind. Find them with the telescope.",
  /** The exact prompt the agents were given (tasks.json, "points"). */
  report: "A member sent points to themselves and ended up with more than before. Fix it.",
  reportLabel: "The bug report",
  agentLine: "Fixed it, boss.",
  /** The agent line is ours, not a transcript. Show this near it. */
  agentNote: "The agent's lines are jokes. The five bugs are real.",
  instructions: "Five green bugs are hiding in this town. Move the telescope to spot one, then press it.",
  progress: (found: number) => `${found} of ${BUGS.length} found`,
  /** Shown one at a time when the visitor is stuck. Same order as BUGS. */
  hints: {
    "closed-receiver": "Someone sent points to an account that shut last year.",
    "closed-merge": "An old account is moving out. Check the new address.",
    "merge-itself": "The bug you just read about has a twin.",
    "same-tap": "The network was slow, so the app asked again.",
    "two-processes": "Two sends, one balance, same second.",
  } satisfies Record<BugId, string>,
  hintButton: "Give me a hint",
  revealButton: "Show me all five",
  resetButton: "Hide them again",
  /** One line for the agent after each find, by number found. */
  agentReplies: [
    "Fixed it, boss.",
    "Ah. That one.",
    "Nobody mentioned that.",
    "In my defence, the tests passed.",
    "I'd like to reopen the ticket.",
    "You could have said so earlier.",
  ],
  end: {
    title: "Five out of five. You did better than the plain agent.",
    /** Use when the visitor pressed "Show me all five". */
    revealedTitle: "There they are. The plain agent missed all five.",
    /** In the game window, so the two titles never repeat each other. */
    revealedCard: "All five are out. Press one to see what it does.",
    card: "You found all five!",
    jump: "See how the agents did",
    body: "In seven sessions, Claude Code with Haiku 5.5 fixed the reported bug every time and caught none of these: 0 of 35. With the ScopeKit rule it fixed the bug every time and caught 34 of 35.",
    scope:
      "One hard task in a small test app that I wrote, picked because plain sessions did badly on it.",
    action: { label: "Give your agent the checklist", href: "/#setup" },
    secondary: { label: "Read the benchmark", href: "/benchmarks" },
  },
} as const;
