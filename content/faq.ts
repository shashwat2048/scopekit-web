// Plain text only: the FAQ structured data reads this array as it is.
// The comment above each answer names its source in the ScopeKit repo, unless it says otherwise.

export type FaqItem = { question: string; answer: string };

export const FAQ: FaqItem[] = [
  {
    // README.md, core/awareness.md
    question: "What is ScopeKit?",
    answer:
      "ScopeKit is a free, open-source toolkit for AI coding agents. Its main part is a short rule with four checks, which your agent runs when a change affects money, stock, balances, limited capacity, or the status of an order, booking or payment. It also has local commands for exploring a repository and 27 optional workflows.",
  },
  {
    // ScopeKit-Story.md in this project, NOTICE.md
    question: "Who made ScopeKit?",
    answer:
      "I did. I'm Shashwat Shinghal, a software engineer who works mostly on backend systems. It began as my own coding setup in December 2026, and then I released it. Eight of the 27 workflows are adapted from pstack by Lauren Tan, under the MIT license.",
  },
  {
    // LICENSE, README.md "Available on Agensi"
    question: "Is ScopeKit free?",
    answer:
      "Yes. It's open source under the MIT license, on GitHub and on Agensi.",
  },
  {
    // README.md "Compatibility" and "Evidence and transparency"
    question: "Does ScopeKit work with Claude Code, Cursor or Codex?",
    answer:
      "Yes, it has setup for all three, plus Copilot CLI and Gemini CLI. Windsurf support is experimental. In Cursor, Aware mode needs you to paste one rule into User Rules. So far I've measured results in Claude Code.",
  },
  {
    // benchmarks/aware_ab/README.md, VERIFICATION.md (2.1.4)
    question: "Does ScopeKit really catch more bugs?",
    answer:
      "Yes, on the risky changes it's built for. On a points-transfer task, Claude Code with Haiku 5.5 caught 0 of 35 related bugs without the rule and 34 of 35 with it. In a smaller check of version 2.1.4, on three tasks I'd already used, it caught 36 of 36, against 9 of 36 without the rule. The test apps are small ones I wrote. The benchmarks page covers the 2.1.2 tests, and the 2.1.4 check is in the verification report on GitHub.",
  },
  {
    // SECURITY.md
    question: "Is my code sent anywhere?",
    answer:
      "Not by ScopeKit. Its install, routing and mapping run on your computer, with no telemetry and no model calls. Your coding agent still talks to its own provider, under that provider's data policy.",
  },
  {
    // README.md "Quick start"
    question: "How do I install ScopeKit?",
    answer:
      "Open your project in your coding agent and paste the Aware setup prompt from this page. The agent downloads ScopeKit from GitHub, shows a preview and then installs one short rule. You need Git, Python 3.10 or newer, and an agent that can run terminal commands.",
  },
  {
    // README.md "Switch modes or uninstall"
    question: "How do I uninstall ScopeKit?",
    answer:
      "For a personal install, preview with python3 -I ~/scopekit/kit.py uninstall --global --dry-run, then run it again without --dry-run. For a project install, do the same from the project's root without --global. In Cursor, also delete the ScopeKit text from User Rules.",
  },
  {
    // README.md "Quick start". Package owners checked on npm and PyPI, 25 December 2026.
    question: "Is this the scopekit package on npm or PyPI?",
    answer:
      "No. Those names belong to other projects. This ScopeKit installs from github.com/shashwat2048/scopekit.",
  },
];
