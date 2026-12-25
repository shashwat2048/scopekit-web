// The prompts are copied byte for byte from the ScopeKit 2.1.4 README. Do not edit them here.

export type ModeId = "aware" | "complete" | "standalone";

export type Mode = {
  id: ModeId;
  name: string;
  recommended: boolean;
  bestFor: string;
  adds: string;
  description: string;
  /** Something to know before choosing. Always show it. */
  note: string;
  prompt: string;
};

const AWARE_PROMPT = `Set up ScopeKit Aware for me across projects. Do not change this project.

1. Check for Git and Python 3.10+. Stop if either is missing.
2. Clone https://github.com/shashwat2048/scopekit to ~/scopekit.
   If it exists, confirm its origin is that repository and reuse it.
   If it is older than 2.1.4 with no local changes on main, run
   git pull --ff-only. Never overwrite local work.
3. Read kit.py and engine/install.py there before running them. Below,
   KIT means: python3 -I ~/scopekit/kit.py
   On Windows: py -3 -I "$HOME\\scopekit\\kit.py"
   Run KIT --version. Stop if it is below 2.1.4.
4. Run KIT doctor --global to detect my clients and any existing install.
   Check this project's AGENTS.md, .claude/rules and .scopekit for
   ScopeKit content too. Report any overlap and leave it in place.
5. Preview, with CLIENTS set to the ones I use from
   codex,claude,cursor,copilot,gemini,windsurf:
   KIT install --global --profile aware --agents CLIENTS --native off --no-map --dry-run
   If doctor showed a personal receipt, preview this instead:
   KIT update --global --profile aware --native off --no-map --dry-run
6. Stop on any conflict. If the preview removes files, show me first.
   Otherwise run the same command without --dry-run, then
   KIT verify --global. Keep all my other instructions unchanged.
7. For Cursor, show me ~/.scopekit/CURSOR.md to paste into User Rules,
   replacing only older ScopeKit text.
8. Tell me to open a new chat and ask: "Which local tool can help you
   trace a feature, and when would you skip it?"`;

const COMPLETE_PROMPT = `Set up ScopeKit Complete in this Git project only.

1. Check for Git and Python 3.10+. Stop if either is missing.
2. Clone https://github.com/shashwat2048/scopekit.git to ~/scopekit,
   outside this project. If it exists, confirm its origin is that
   repository and reuse it. If it is older than 2.1.4 with no local
   changes on main, run git pull --ff-only. Never overwrite local work.
3. Read kit.py and engine/install.py there before running them. Below,
   KIT means: python3 -I ~/scopekit/kit.py
   On Windows: py -3 -I "$HOME\\scopekit\\kit.py"
   Run KIT --version. Stop if it is below 2.1.4.
4. From the project root run KIT doctor and KIT doctor --global. If either
   shows a receipt or bundle, or .scopekit exists here, stop and explain
   my options. Do not change that install.
5. Preview, with CLIENTS set to the ones I use from
   codex,claude,cursor,copilot,gemini,windsurf:
   KIT install --profile fullstack --agents CLIENTS --native off --no-map --dry-run
6. Stop on any conflict. Otherwise run the same command without
   --dry-run, then KIT verify. Keep my existing rules and local changes.
7. Run KIT map --limit 5. Show me one real entry point, a related test if
   there is one, and the files this setup changed.

Do not edit application code or global settings, commit or push.`;

const STANDALONE_PROMPT = `Try ScopeKit on this Git project without installing it.

1. Check for Git and Python 3.10+. Stop if either is missing.
2. Clone https://github.com/shashwat2048/scopekit to ~/scopekit,
   outside this project. If it exists, confirm its origin is that
   repository and reuse it without changing it.
3. Read kit.py there before running it. Below,
   KIT means: python3 -I ~/scopekit/kit.py
   On Windows: py -3 -I "$HOME\\scopekit\\kit.py"
   Run KIT --version.
4. From the project root run KIT map --limit 5. Pick a real source file
   from the result and run KIT tests FILE --limit 3.
5. Open the best match. Tell me what the file does, what one assertion
   actually proves, and what looks untested. If no test exists, say so.

Do not install rules, save a map, edit files or change agent settings.`;

const UPGRADE_PROMPT = `Upgrade my existing ScopeKit setup to the latest version.

1. Find my ScopeKit checkout, usually ~/scopekit. Confirm its origin is
   https://github.com/shashwat2048/scopekit. If there is no checkout,
   clone that repository to ~/scopekit. If something else is there, stop.
2. Below, KIT means: python3 -I ~/scopekit/kit.py
   On Windows: py -3 -I "$HOME\\scopekit\\kit.py"
   Use the real path if my checkout is elsewhere. Note KIT --version.
3. If the checkout is on main with no local changes, run
   git pull --ff-only there. Otherwise stop and keep my work. Show the
   new version and summarize what CHANGELOG.md says changed.
4. Run KIT doctor --global, then KIT doctor from this project's root.
   Upgrade only a scope that shows a receipt. If neither does, the
   checkout was all I had to upgrade. If a bundle has no receipt, my
   team may own it, so leave it and tell me.
5. Preview each scope that has a receipt:
   Personal: KIT update --global --no-map --dry-run
   Project: KIT update --no-map --dry-run
6. Stop on any conflict. If a preview removes files, show me first.
   Otherwise run the same command without --dry-run, then
   KIT verify --global or KIT verify to match.
7. If I use Cursor with a personal install, show me ~/.scopekit/CURSOR.md
   to replace the older ScopeKit text in User Rules. Then rerun
   KIT doctor --global and tell me about any Cursor rule it flags.
8. Report the old and new versions and what changed. Remind me to open
   a new chat.

Do not switch modes, change my other rules, commit or push.`;

export const MODES: Mode[] = [
  {
    id: "aware",
    name: "Aware",
    recommended: true,
    bestFor: "Everyday work across all your projects",
    adds: "One short personal rule per client",
    description:
      "Your agent gets the rule with the four checks. It also learns where the ScopeKit commands are, and decides when to use them.",
    note: "This is the one with the four checks. Keep the ~/scopekit folder afterwards, because the rule points to it.",
    prompt: AWARE_PROMPT,
  },
  {
    id: "complete",
    name: "Complete",
    recommended: false,
    bestFor: "One project, or a team sharing a repo",
    adds: "Project instructions and all 27 workflows",
    description:
      "Your project gets its own instructions and a copy of every workflow. You can review it all as a normal Git diff before sharing it.",
    note: "Its project guide does not include the four-check rule I benchmarked. That one lives in Aware.",
    prompt: COMPLETE_PROMPT,
  },
  {
    id: "standalone",
    name: "Standalone",
    recommended: false,
    bestFor: "Trying it once",
    adds: "Nothing beyond the ScopeKit checkout",
    description:
      "Use the commands straight from their own folder. This prompt gives you a first look at your project and changes nothing in it.",
    note: "Nothing is installed, so later requests need “use ScopeKit from ~/scopekit”.",
    prompt: STANDALONE_PROMPT,
  },
];

export const UPGRADE = {
  title: "Already using ScopeKit?",
  body: "Paste this in a project that uses it. It keeps the mode and clients you chose. Run it again in each project that has its own Complete install.",
  prompt: UPGRADE_PROMPT,
};

export const REMOVE = {
  title: "Changed your mind?",
  body: "Preview first, then repeat the command without --dry-run. In Cursor, also delete the ScopeKit text you pasted into User Rules.",
  commands: [
    {
      label: "Remove a personal install",
      command: "python3 -I ~/scopekit/kit.py uninstall --global --dry-run",
    },
    {
      label: "Remove a project install, from its root",
      command: "python3 -I ~/scopekit/kit.py uninstall --dry-run",
    },
  ],
};

export type ClientSupport = { client: string; aware: string; complete: string };

export const COMPATIBILITY: { title: string; rows: ClientSupport[]; note: string; href: string } = {
  title: "Which agents it works with",
  rows: [
    { client: "Claude Code, Codex, Copilot CLI, Gemini CLI", aware: "Automatic", complete: "Automatic" },
    { client: "Cursor", aware: "Paste one rule into User Rules", complete: "Automatic" },
    { client: "Windsurf", aware: "Automatic, experimental", complete: "Automatic, experimental" },
    {
      client: "Other clients",
      aware: "Import one file by hand",
      complete: "Automatic if the client reads AGENTS.md",
    },
  ],
  note: "“Automatic” means ScopeKit writes the file that client is documented to read. Each client decides whether to load it, so confirm in a new chat. So far I've measured results in Claude Code.",
  href: "https://github.com/shashwat2048/scopekit/blob/v2.1.4/docs/COMPATIBILITY.md",
};

export const REQUIREMENTS = {
  title: "What you need",
  items: ["Git", "Python 3.10 or newer", "A coding agent that can run terminal commands"],
  note: "Tested locally on macOS, with CI jobs for macOS, Linux and Windows. Check the verification report before relying on Windows.",
  href: "https://github.com/shashwat2048/scopekit/blob/v2.1.4/VERIFICATION.md",
};
