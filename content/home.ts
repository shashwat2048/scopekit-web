// All homepage copy. Render it as written.
// Facts: ScopeKit README.md, core/awareness.md and benchmarks/aware_ab, v2.1.2.

export type Action = { label: string; href: string };

const GITHUB = "https://github.com/shashwat2048/scopekit";
const AGENSI = "https://agensi.io/skills/scopekit";
const YOUTUBE = "https://www.youtube.com/@shashwatshinghal2048";
const RELEASE = `${GITHUB}/releases/tag/v2.1.4`;

/** Section ids on the homepage. Links across the site use these. */
export const SECTION_IDS = {
  what: "what-it-is",
  bugHunt: "bug-hunt",
  checks: "four-checks",
  proof: "proof",
  howToUse: "how-to-use",
  tools: "tools",
  shorts: "shorts",
  story: "story",
  faq: "faq",
} as const;

export const NAV: Action[] = [
  { label: "Home", href: "/" },
  { label: "Bug hunt", href: "/#bug-hunt" },
  { label: "How to use it", href: "/#how-to-use" },
  { label: "Benchmarks", href: "/benchmarks" },
  { label: "The story", href: "/story" },
  { label: "GitHub", href: GITHUB },
];

export const HERO = {
  headline: "Your agent fixed the bug. Which one?",
  sentence:
    "ScopeKit is a free checklist for AI coding agents. When they fix one bug, it sends them looking for the others hiding nearby.",
  primary: { label: "Get the setup prompt", href: "/#setup" } satisfies Action,
  secondary: { label: "Play the bug hunt", href: "/#play" } satisfies Action,
  proof: { label: "Caught 34 of 35 bugs the agent missed.", href: "/benchmarks" } satisfies Action,
  worksWith: "Works with Claude Code, Cursor, Codex, Copilot CLI and Gemini CLI.",
  note: "Free, open source and local. You need Git and Python 3.10+.",
  /** Alt text for the scene and its still fallback. */
  sceneAlt: "A cartoon calico cat looking through a violet telescope.",
};

export const WHAT_IT_IS = {
  title: "What is ScopeKit?",
  paragraphs: [
    "Coding agents are good at fixing the bug you describe. They can miss the same bug in another part of your code.",
    "ScopeKit is a short rule your agent reads. When a change affects money, stock, balances, limited spots, or the status of an order, booking or payment, the rule tells it to run four checks before it says done. Other changes skip them.",
    "It also comes with local commands for finding your way around a repository, and 27 optional workflows.",
  ],
};

export const WHO_ITS_FOR = {
  title: "It's for you if",
  situations: [
    {
      title: "Your code moves something people count",
      body: "Payments, credits, stock, bookings, points. If two customers can want the last one, this is for you.",
    },
    {
      title: "You merge code an agent wrote",
      body: "The tests pass and the diff looks tidy. You still want to know what it didn't check.",
    },
    {
      title: "You keep typing the same reminder",
      body: "“Use a transaction. Think about retries.” Put it in once and stop repeating yourself.",
    },
    {
      title: "You pay people who build with AI",
      body: "Oversold stock, double charges, a refund that goes out twice. These are the bugs it looks for. Send your developers this page.",
    },
  ],
  notFor: {
    title: "Skip it if",
    body: "Nothing in your app is shared, counted or paid for. A static page has nowhere for these bugs to hide.",
  },
};

export const WHY = {
  title: "Why it exists",
  paragraphs: [
    "I gave Claude Code a bug report with five related bugs hiding nearby. It fixed the reported one in all seven sessions. It caught none of the other five in any of them.",
    "The agent wasn't being careless. Nobody had asked. So ScopeKit asks.",
  ],
};

export type Check = {
  number: 1 | 2 | 3 | 4;
  title: string;
  /** Plain explanation. */
  body: string;
  /** Tiny concrete example, all from the points-transfer test app except 3. */
  example: string;
  /** Wording from core/awareness.md on the main branch. */
  rule: string;
};

export const CHECKS: {
  title: string;
  intro: string;
  items: Check[];
  after: string;
  ruleLabel: string;
  ruleIntro: string;
  copyLabel: string;
  source: Action;
} = {
  title: "Four questions before “done”",
  intro: "This is the whole trick. Your agent asks itself these when a change affects money, stock, balances or bookings.",
  items: [
    {
      number: 1,
      title: "Who else writes this?",
      body: "Find every function that changes the same data, and fix the same fault there too.",
      example: "You fixed transfer(). merge() changes the same points and has the same bug.",
      rule: "Find every function that writes the same data. Fix the same fault there. Leave unrelated features alone.",
    },
    {
      number: 2,
      title: "What if two run at once?",
      body: "Assume two requests arrive at the same moment. Check the balance inside the update itself, or lock it before reading.",
      example: "Two sends both read 50 points and both take off 20. The balance says 30. It should say 10.",
      rule: "Assume two processes run this at once. Use a conditional update and check the affected row count, a unique constraint, or a lock before the read (SELECT ... FOR UPDATE, SQLite BEGIN IMMEDIATE). Plain transactions are not enough.",
    },
    {
      number: 3,
      title: "What if it arrives again?",
      body: "Assume the same operation comes back, even with a new ID on it.",
      example: "A payment notice is delivered twice, the second time under a new event ID. The customer gets one top-up.",
      rule: "Assume the same operation arrives again, including under a new ID.",
    },
    {
      number: 4,
      title: "What if it stops halfway?",
      body: "Make each multi-step operation fail in the middle, and confirm nothing is left behind.",
      example: "The sender is charged, then the receiver's account turns out to be closed. Both steps must undo.",
      rule: "Make each multi-step operation fail halfway and confirm nothing is left behind.",
    },
  ],
  after:
    "Then it reproduces the ones that could happen in your code, with one short test each, and says which it did not cover.",
  ruleLabel: "Just want the four checks?",
  ruleIntro: "Paste them into the file your agent reads, such as CLAUDE.md or AGENTS.md. No install, no Python.",
  copyLabel: "Copy the four checks",
  source: { label: "See the rule on GitHub", href: `${GITHUB}/blob/main/core/awareness.md` },
};

/** The checklist as plain text, for people who would rather paste it than install anything. */
export const CHECKLIST = `## Before you finish a fix

When a change affects money, stock, balances, limited capacity, or the status of an order, booking or payment, do these before you finish, even if not asked. Skip them for other changes, including ordinary database, cache and library bugs.

${CHECKS.items.map((check) => `${check.number}. ${check.rule}`).join("\n")}

Reproduce only those that could happen here, with one short test each. Say which you did not cover.
`;

export const PROOF = {
  title: "Both fixed the bug. One kept looking.",
  intro:
    "Seven sessions with the rule, seven without, on the points-transfer task from the bug hunt. Hidden tests looked for five related bugs in each session.",
  /** Verified against benchmarks.generated.json. */
  stats: [
    { label: "Reported bug fixed", without: "7 of 7", with: "7 of 7" },
    { label: "Related bugs caught", without: "0 of 35", with: "34 of 35" },
  ],
  withoutLabel: "Plain Claude Code",
  withLabel: "With the ScopeKit rule",
  scope: "Measured in Claude Code with Haiku 5.5, on one hard task in a small test app I wrote.",
  /** More wins from the same report. Percentages are related failures caught. */
  winsTitle: "And it wasn't a one-off",
  wins: [
    { title: "A class-booking app", without: 31, with: 100, note: "Haiku 5.5, 12 sessions each, using the checklist on its own." },
    { title: "The same app, a bigger model", without: 25, with: 100, note: "Opus 5.6, 3 sessions each, using the checklist on its own." },
  ],
  benefits: [
    { title: "The fix you asked for still lands", body: "Every session, with or without ScopeKit, fixed the bug it was given." },
    { title: "Small jobs stay small", body: "Asked to fix a typo, the agent fixed the typo. The checks only wake up when something shared is at stake." },
    { title: "Nothing to remember", body: "The checks sit in your agent's rules. You ask for a fix the way you always do." },
  ],
  action: { label: "Read the ScopeKit benchmarks", href: "/benchmarks" } satisfies Action,
};

export const HOW_TO_USE = {
  title: "How to use ScopeKit",
  intro:
    "Paste one prompt into your coding agent and it does the setup. If you're unsure, choose Aware. It's the one that carries the four checks.",
  steps: [
    {
      title: "Open your project in your agent",
      body: "Claude Code, Codex, Cursor, Copilot CLI or Gemini CLI. Windsurf support is experimental. Your agent has to be able to run terminal commands.",
    },
    {
      title: "Paste the prompt",
      body: "It checks for Git and Python, previews an install before writing anything, and stops if it conflicts with your setup.",
    },
    {
      title: "Open a new chat and work as usual",
      body: "There are no commands to memorize. The rule speaks up when a change is risky.",
    },
  ],
  copyLabel: "Copy the prompt",
  copiedLabel: "Copied",
  examplesTitle: "Then ask in plain language",
};

/** Example requests, word for word from the README. */
export const EXAMPLE_REQUESTS: { title: string; request: string }[] = [
  {
    title: "Learn a new repository",
    request: "I'm new here. Where does a request enter this app, and which test should I read first?",
  },
  {
    title: "Investigate a payment bug",
    request:
      "Some customers are charged twice when a webhook is retried. Find the cause and show me a failing test before you fix it.",
  },
  {
    title: "Trace a feature end to end",
    request: "Follow the checkout button from the click to the database. Don't edit anything.",
  },
  {
    title: "Review a redesign",
    request:
      "Compare the new homepage with the old one on phone and desktop. Did we lose any content, links or keyboard access?",
  },
  {
    title: "Check your changes",
    request: "Review my uncommitted changes. What could break, and what isn't tested?",
  },
];

export type Tool = {
  name: string;
  /** What it is for, in one line. */
  use: string;
  /** Arguments after `python3 -I ~/scopekit/kit.py`. */
  command: string;
  /** Real output, with lines left out when `trimmed` is true. */
  output: string;
  trimmed: boolean;
};

export const TOOLS: {
  title: string;
  intro: string;
  sampleLabel: string;
  trimmedLabel: string;
  prefix: string;
  items: Tool[];
  honesty: string;
  workflowsTitle: string;
  workflowsIntro: string;
} = {
  title: "A map, for agents who don't ask directions",
  intro:
    "Seven local commands for looking around a repository. They need Git and Python and make no model calls. You can run them, or let your agent decide.",
  sampleLabel: "Example output, from running the command on ScopeKit's own code",
  trimmedLabel: "Shortened",
  prefix: "python3 -I ~/scopekit/kit.py",
  items: [
    {
      name: "map",
      use: "See the layout, entry points and tests of a project.",
      command: "map --in-dir engine --limit 3",
      output: [
        "# Repository map",
        "## Source roots",
        "`engine (8)`",
        "## Starting points",
        "- Routes and HTTP · `engine/router.py`",
      ].join("\n"),
      trimmed: true,
    },
    {
      name: "find",
      use: "Find where a name is defined and who uses it.",
      command: "find references --limit 4",
      output: [
        "engine/frontend.py:36-39 def references",
        "engine/skills.py:90-94 def references",
        "tests/snippets.mjs:74-74 ~decl preferences",
        "tests/test_system.py:134-145 def KitTests.test_skill_references",
        "11 rows, 7 hidden, 0 unreadable",
      ].join("\n"),
      trimmed: false,
    },
    {
      name: "outline",
      use: "List what a file declares, with line numbers.",
      command: "outline engine/skills.py",
      output: [
        "engine/skills.py:57-66 def select",
        "engine/skills.py:68-70 def guide",
        "engine/skills.py:72-79 def index",
        "engine/skills.py:81-88 def load",
        "engine/skills.py:90-94 def references",
        "engine/skills.py:96-100 def reference",
        "6 rows, 0 hidden, 0 unreadable",
      ].join("\n"),
      trimmed: false,
    },
    {
      name: "deps",
      use: "Follow the direct imports of a file.",
      command: "deps engine/router.py",
      output: [
        "Static imports and possible local matches",
        ".frontend  → engine/frontend.py",
        ".skills  → engine/skills.py",
        "re",
      ].join("\n"),
      trimmed: true,
    },
    {
      name: "tests",
      use: "Suggest test files for a source file, matched by path.",
      command: "tests engine/router.py --limit 3",
      output: [
        "Test candidates by path. Confirm coverage before running.",
        "tests/test_router.py",
      ].join("\n"),
      trimmed: false,
    },
    {
      name: "changes",
      use: "See which functions changed since a commit or tag.",
      command: "changes --base v2.1.0 --in-dir engine --limit 5",
      output: [
        "Working tree vs 216d329a5d54 including untracked files. JS/TS locations are approximate.",
        "engine/__init__.py now <module>@2 | base <module>@2",
        "engine/skills.py now <module>@89, references@90, <module>@95, reference@96",
        "2 rows, 0 hidden, 0 unreadable",
      ].join("\n"),
      trimmed: false,
    },
    {
      name: "skills",
      use: "Read one workflow or its notes, only when you need it.",
      command: "skills backend-systems --ref risk",
      output: [
        "# Backend risk checks",
        "Use the sections that apply. Follow project conventions and the installed framework version.",
        "## Money, retries and concurrent writers",
      ].join("\n"),
      trimmed: true,
    },
  ],
  honesty:
    "These are extras for you or your agent to run any time. The four checks are the part I benchmarked.",
  workflowsTitle: "27 workflows, all optional",
  workflowsIntro:
    "Short guides your agent can open when a job needs one. Pick a topic to look inside.",
};

/** The quote is the owner's own homepage introduction. Do not edit it. */
export const STORY_TEASER = {
  title: "Why I built ScopeKit",
  quote: [
    "I built ScopeKit because I wanted to save tokens. After several releases, hundreds of benchmark attempts and some uncomfortable results, I discovered where it could genuinely help AI coding agents.",
    "This is the story of that experiment.",
  ],
  author: { label: "Shashwat Shinghal", href: "/shashwat-shinghal" } satisfies Action,
  action: { label: "Read the whole story", href: "/story" } satisfies Action,
};

export const SHORTS_SECTION = {
  title: "The cartoons",
  intro: "Agent problems, explained in under a minute each. I make them on YouTube as Shashwat Ships.",
  action: { label: "Watch on YouTube", href: YOUTUBE } satisfies Action,
};

export const FAQ_SECTION = { title: "Fair questions" };

export const FINAL_CTA = {
  title: "Let the cat look before you merge",
  body: "One prompt to set up. One short rule per client. One prompt to upgrade, and two commands to preview and remove it.",
  primary: { label: "Get the setup prompt", href: "/#setup" } satisfies Action,
  secondary: { label: "View on GitHub", href: GITHUB } satisfies Action,
};

export const FOOTER = {
  tagline: "Help your AI coding agent catch the bugs you didn't know to ask about.",
  groups: [
    {
      title: "ScopeKit",
      links: [
        { label: "How to use it", href: "/#how-to-use" },
        { label: "ScopeKit benchmarks", href: "/benchmarks" },
        { label: "Questions", href: "/#faq" },
      ],
    },
    {
      title: "Get it",
      links: [
        { label: "GitHub", href: GITHUB },
        { label: "Agensi", href: AGENSI },
        { label: "Release 2.1.4", href: RELEASE },
      ],
    },
    {
      title: "About",
      links: [
        { label: "The story behind ScopeKit", href: "/story" },
        { label: "About me", href: "/shashwat-shinghal" },
        { label: "YouTube", href: YOUTUBE },
      ],
    },
  ] satisfies { title: string; links: Action[] }[],
  license: "ScopeKit is free under the MIT license.",
  numbers: "Every number on this site comes from a published file in the ScopeKit repository.",
};
