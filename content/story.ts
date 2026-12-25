// The owner's story, word for word from ScopeKit-Story.md. Do not edit the text here.
// MAKER, at the end, is site copy that uses facts from the same file.

export type Inline = string | { text: string; strong?: true; em?: true; href?: string };
export type RichText = Inline[];

export type StoryBlock =
  | { type: "paragraph"; text: RichText }
  | { type: "heading"; text: string }
  | { type: "list"; ordered: boolean; items: RichText[] }
  | { type: "table"; align: ("left" | "right")[]; head: string[]; rows: RichText[][] };

export type StorySection = {
  id: string;
  /** "01" to "10". Missing on "What I learned". */
  number?: string;
  title: string;
  blocks: StoryBlock[];
};

export type TimelineEntry = { date: string; milestone: string; description: string };

export const STORY_TITLE = "The story behind ScopeKit";

export const STORY_SUBTITLE = "From a personal Cursor setup to an open-source experiment in making AI coding agents better engineers.";

/** The owner's homepage introduction. The same text is in STORY_TEASER in home.ts. */
export const STORY_INTRO: string[] = [
  "I built ScopeKit because I wanted to save tokens. After several releases, hundreds of benchmark attempts and some uncomfortable results, I discovered where it could genuinely help AI coding agents.",
  "This is the story of that experiment."
];

/** Sections 01 to 10. The failed benchmark is FAILED_BENCHMARK_ID. Keep it prominent. */
export const STORY_SECTIONS: StorySection[] = [
  {
    "id": "it-started-with-a-personal-frustration",
    "number": "01",
    "title": "It started with a personal frustration",
    "blocks": [
      {
        "type": "paragraph",
        "text": [
          "In December 2026, I was working as a software engineer at Biffle, primarily developing backend systems using Django, PostgreSQL, Redis and Celery."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "AI coding agents had become a significant part of my everyday development workflow. I was using Cursor, Claude Code and Codex to understand codebases, investigate bugs, design solutions and implement features."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "But something constantly bothered me."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "My agents would spend a considerable amount of their context exploring repositories, rediscovering architecture, reading unrelated files and overlooking important engineering decisions. I would repeatedly provide the same instructions about database transactions, concurrency, idempotency, testing and coding conventions."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Every new conversation felt like onboarding a new developer."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I wanted to make my development environment more efficient. I wanted to spend fewer tokens, make fewer unnecessary requests and get better engineering outcomes from the models I was already paying for."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "So I started experimenting with my Cursor setup."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "There was no product idea, business plan or intention to launch anything publicly. I simply wanted to improve the way I worked."
        ]
      }
    ]
  },
  {
    "id": "building-my-ideal-development-environment",
    "number": "02",
    "title": "Building my ideal development environment",
    "blocks": [
      {
        "type": "paragraph",
        "text": [
          "I began by restructuring my repository instructions, documenting architectural decisions and creating a repository navigation tool that helped agents locate relevant code, dependencies and tests."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I curated engineering guidelines for the problems I regularly encountered as a backend developer."
        ]
      },
      {
        "type": "list",
        "ordered": false,
        "items": [
          [
            "Database transactions and concurrency."
          ],
          [
            "Payment and billing reliability."
          ],
          [
            "Idempotency and retries."
          ],
          [
            "System architecture."
          ],
          [
            "Security and performance."
          ],
          [
            "Debugging and regression testing."
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "While working with this setup, I even uncovered a potential concurrency issue in an existing backend flow. It made me appreciate how valuable it could be for an agent to investigate the consequences of a change beyond the immediate task."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "The setup felt promising, but there was one limitation. Everything was tied to a particular repository."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I started wondering whether I could carry this environment across every project I worked on, regardless of which coding agent I used."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "That question became the foundation of ScopeKit."
        ]
      }
    ]
  },
  {
    "id": "from-a-personal-toolkit-to-scopekit",
    "number": "03",
    "title": "From a personal toolkit to ScopeKit",
    "blocks": [
      {
        "type": "paragraph",
        "text": [
          "I expanded the idea beyond backend development."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I wanted a unified toolkit that could help with frontend, backend and full-stack projects. Something that could adapt to the task, understand the repository and give an agent access to relevant engineering knowledge when required."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "For frontend development, I explored design systems, typography, accessibility, animation, visual composition, motion libraries and ways to improve the generic-looking interfaces AI agents often generate."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I studied existing community skills, open-source tools, engineering workflows and design resources, incorporating useful ideas while developing workflows of my own."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Eventually, the collection grew into a cross-agent toolkit with 27 specialized workflows."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I called it ",
          {
            "text": "ScopeKit",
            "strong": true
          },
          "."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "The idea was to give an agent a better understanding of the scope of its work, the code it needed to investigate and the engineering considerations surrounding its decisions."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I released it publicly on GitHub, shared it on LinkedIn and eventually received an invitation from Agensi, an AI agent skills marketplace, to list the project on its platform."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Something I had originally built for myself was now available to other developers."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "That was an incredibly exciting moment for me."
        ]
      }
    ]
  },
  {
    "id": "the-uncomfortable-question",
    "number": "04",
    "title": "The uncomfortable question",
    "blocks": [
      {
        "type": "paragraph",
        "text": [
          "As newer and more capable AI models emerged, I started questioning the very foundation of ScopeKit."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Modern coding agents were already remarkably intelligent. They could navigate repositories, reason about architecture, write tests and solve complex engineering problems independently."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Did they really need everything I was giving them?"
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Could additional instructions interfere with their natural reasoning? Could loading dozens of skills introduce unnecessary context? Could the techniques that helped older models actually make newer models less efficient?"
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Most importantly, was ScopeKit delivering any measurable improvement?"
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I had spent considerable time building it. I had released multiple versions, improved documentation, refined workflows and expanded compatibility."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "But I wanted evidence."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "So I decided to benchmark it."
        ]
      }
    ]
  },
  {
    "id": "the-benchmarks-that-changed-everything",
    "number": "05",
    "title": "The benchmarks that changed everything",
    "blocks": [
      {
        "type": "paragraph",
        "text": [
          "The results were disappointing."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "In my initial benchmark of ScopeKit v1.3.0, I compared 77 matched coding-agent runs with and without the standard ScopeKit installation."
        ]
      },
      {
        "type": "table",
        "align": [
          "left",
          "right"
        ],
        "head": [
          "ScopeKit v1.3.0 benchmark",
          "Result"
        ],
        "rows": [
          [
            [
              "Matched pairs with identical core correctness outcomes"
            ],
            [
              "77/77"
            ]
          ],
          [
            [
              "Pairs where ScopeKit increased estimated cost"
            ],
            [
              "57/77"
            ]
          ],
          [
            [
              "Pairs where ScopeKit took longer"
            ],
            [
              "51/77"
            ]
          ],
          [
            [
              "Recorded explicit ScopeKit command invocations"
            ],
            [
              "0"
            ]
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": [
          {
            "text": "Read the original benchmark report",
            "href": "https://github.com/shashwat2048/scopekit/blob/v2.1.2/benchmarks/agent_ab/results/final.md"
          }
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I had built ScopeKit to save tokens, reduce costs and improve efficiency. Yet the evidence showed that its standard installation generally introduced more overhead without improving the requested task outcomes."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "The irony was painful."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I had exhausted multiple AI usage allowances across different platforms trying to build a tool that would save those very resources."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I genuinely considered abandoning the project."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I questioned whether I had created anything useful at all. It would have been easy to publish the impressive-looking features, ignore the disappointing measurements and move on."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "But I wouldn't have been satisfied with that."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I decided to publish the results and fundamentally rethink ScopeKit."
        ]
      }
    ]
  },
  {
    "id": "starting-again-with-version-2-0",
    "number": "06",
    "title": "Starting again with version 2.0",
    "blocks": [
      {
        "type": "paragraph",
        "text": [
          "Version 2.0 was an exercise in removing unnecessary complexity."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I made ScopeKit's repository navigation tools available independently, without requiring persistent instructions, mandatory workflows or extensive project setup."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "The existing engineering workflows remained available on demand."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "However, I still wanted agents to know that ScopeKit existed. I didn't want developers to manually decide which workflow or command to use for every task."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "That led to version 2.1 and the introduction of three ways to use ScopeKit."
        ]
      },
      {
        "type": "list",
        "ordered": false,
        "items": [
          [
            {
              "text": "Aware",
              "strong": true
            },
            " — a small persistent rule that gives agents awareness of ScopeKit and lets them decide when to use it."
          ],
          [
            {
              "text": "Complete",
              "strong": true
            },
            " — the full collection of project-level engineering workflows."
          ],
          [
            {
              "text": "Standalone",
              "strong": true
            },
            " — direct access to ScopeKit's tools without installing persistent agent instructions."
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "My philosophy was evolving towards giving intelligent agents relevant resources, minimal interference and the autonomy to make their own decisions."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "But another round of benchmarking showed that awareness alone still produced little measurable benefit."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I needed to understand why."
        ]
      }
    ]
  },
  {
    "id": "the-breakthrough",
    "number": "07",
    "title": "The breakthrough",
    "blocks": [
      {
        "type": "paragraph",
        "text": [
          "While examining the benchmark failures, I noticed a recurring pattern."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Coding agents were often successful at fixing the problem explicitly described in a request. However, they sometimes overlooked related failures elsewhere in the system."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "An agent could fix a duplicate payment while missing a similar problem in another function. It could prevent a negative balance while overlooking simultaneous withdrawals. It could fix an inventory issue while failing to consider what happens when an operation stops halfway through."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Every individual fix could appear correct, even when the broader system remained vulnerable to related bugs."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "This was familiar territory from my own experience as a backend engineer."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I wondered what would happen if I gave the agent a short, concrete engineering checklist at precisely the moment it needed one."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Four considerations became central to ScopeKit's new approach."
        ]
      },
      {
        "type": "list",
        "ordered": true,
        "items": [
          [
            {
              "text": "Every writer.",
              "strong": true
            },
            " Find other functions that modify the same data and check whether they share the same problem."
          ],
          [
            {
              "text": "Concurrency.",
              "strong": true
            },
            " Consider what happens when multiple processes perform an operation simultaneously."
          ],
          [
            {
              "text": "Idempotency.",
              "strong": true
            },
            " Consider repeated requests, retries and duplicate operations, including those arriving with different identifiers."
          ],
          [
            {
              "text": "Partial failures.",
              "strong": true
            },
            " Verify that failed operations leave the system in a consistent state."
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "These instructions would apply specifically to changes involving money, inventory, balances, limited capacity or other shared state. Ordinary tasks could skip them."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I moved the checklist directly into the awareness rule."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "This became ScopeKit v2.1.2."
        ]
      }
    ]
  },
  {
    "id": "finally-something-measurable",
    "number": "08",
    "title": "Finally, something measurable",
    "blocks": [
      {
        "type": "paragraph",
        "text": [
          "On December 24, 2026, I released v2.1.2 alongside a new benchmark report covering 163 completed agent sessions across several experimental configurations."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "One particular experiment stood out."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "The coding agent was asked to fix a bug where a user could send points to themselves and end up with a higher balance."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Both configurations successfully fixed the reported issue in every run."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "The difference appeared in the additional hidden tests."
        ]
      },
      {
        "type": "heading",
        "text": "ScopeKit v2.1.2 · Points-transfer benchmark"
      },
      {
        "type": "table",
        "align": [
          "left",
          "right",
          "right"
        ],
        "head": [
          "Metric",
          "Without ScopeKit",
          "With ScopeKit"
        ],
        "rows": [
          [
            [
              "Related reliability checks passed"
            ],
            [
              "0/35"
            ],
            [
              {
                "text": "34/35",
                "strong": true
              }
            ]
          ],
          [
            [
              "Related checks passed (%)"
            ],
            [
              "0%"
            ],
            [
              {
                "text": "97.1%",
                "strong": true
              }
            ]
          ],
          [
            [
              "Original fix success"
            ],
            [
              "100%"
            ],
            [
              "100%"
            ]
          ],
          [
            [
              "Repetitions"
            ],
            [
              "7"
            ],
            [
              "7"
            ]
          ],
          [
            [
              "Median estimated execution cost"
            ],
            [
              "$0.0057"
            ],
            [
              "$0.0114"
            ]
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": [
          {
            "text": "Estimated cost increase: 101%.",
            "strong": true
          }
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "One selected synthetic transfer task, repeated seven times per configuration, with five related hidden checks per run. The experiment used Claude Code with Haiku 5.5 and was conducted as a documented exception to the original benchmark plan. It does not establish universal improvements across tasks or models."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          {
            "text": "Explore the complete benchmark and methodology",
            "href": "https://github.com/shashwat2048/scopekit/tree/v2.1.2/benchmarks/aware_ab"
          }
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "For the first time, I had convincing evidence that a specific part of ScopeKit could help an agent catch failures beyond the original request."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "The additional reasoning also came with a cost. The strongest result required approximately twice the estimated execution cost, and other experiments remained inconclusive."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I published those limitations as well."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "If ScopeKit could help developers avoid expensive bugs in critical systems, that was a direction worth exploring. Whether it could reduce overall development costs through fewer regressions and less rework would require further evidence."
        ]
      }
    ]
  },
  {
    "id": "what-scopekit-has-become-today",
    "number": "09",
    "title": "What ScopeKit has become today",
    "blocks": [
      {
        "type": "paragraph",
        "text": [
          "ScopeKit is now a lightweight, local-first toolkit for AI-assisted software engineering."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "It provides repository mapping, symbol discovery, dependency tracing, test discovery, engineering workflows and focused guidance for complex development tasks."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "It runs using Python and Git, requires no external AI service of its own and supports multiple coding-agent environments, including Cursor, Claude Code and Codex."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Developers can choose how much of it they want, and their agents retain the freedom to decide when its tools are useful."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I still care deeply about efficiency. Every instruction, workflow and abstraction should justify the context it consumes."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I also care about something I have come to appreciate even more during this journey. The reliability of the software we build with AI."
        ]
      }
    ]
  },
  {
    "id": "why-i-continue-to-keep-it-open-source",
    "number": "10",
    "title": "Why I continue to keep it open source",
    "blocks": [
      {
        "type": "paragraph",
        "text": [
          "I built ScopeKit as a developer trying to solve a problem in my own everyday work."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I know what it feels like to have limited AI subscriptions, limited resources, ambitious ideas and the desire to get the most out of the tools available."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I want other developers to benefit from what I learned, including the mistakes."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "That is why I have kept the source code, benchmark methodology, positive results, negative results and limitations publicly accessible."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "Anyone can inspect it, experiment with it, challenge its assumptions or improve it."
        ]
      },
      {
        "type": "paragraph",
        "text": [
          "I would rather have a small open-source project with honest, reproducible evidence than make extraordinary claims I cannot support."
        ]
      }
    ]
  }
];

export const FAILED_BENCHMARK_ID = "the-benchmarks-that-changed-everything";

export const WHAT_I_LEARNED: StorySection = {
  "id": "what-i-learned",
  "title": "What I learned",
  "blocks": [
    {
      "type": "paragraph",
      "text": [
        "I started this project trying to make AI agents more efficient."
      ]
    },
    {
      "type": "paragraph",
      "text": [
        "Along the way, I learned about context engineering, agent autonomy, software reliability, benchmarking, experimental design, open-source distribution and the importance of questioning my own work."
      ]
    },
    {
      "type": "paragraph",
      "text": [
        "I learned that adding more instructions can make an already capable model less efficient."
      ]
    },
    {
      "type": "paragraph",
      "text": [
        "I learned that a carefully placed engineering reminder can sometimes have a greater impact than an extensive collection of workflows."
      ]
    },
    {
      "type": "paragraph",
      "text": [
        "And, most importantly, I learned to let evidence influence what I build, even when that evidence is uncomfortable."
      ]
    },
    {
      "type": "paragraph",
      "text": [
        "ScopeKit is still a small project. Its current results are promising, and there is plenty left to learn."
      ]
    },
    {
      "type": "paragraph",
      "text": [
        "But it represents something I genuinely believe in."
      ]
    },
    {
      "type": "paragraph",
      "text": [
        {
          "text": "AI coding agents are becoming increasingly capable. We should help them apply that intelligence where it matters most.",
          "strong": true
        }
      ]
    },
    {
      "type": "paragraph",
      "text": [
        "That is what I want ScopeKit to do."
      ]
    },
    {
      "type": "paragraph",
      "text": [
        "Help your AI coding agent catch the bugs you didn't know to ask about."
      ]
    }
  ]
};

export const STORY_SIGNATURE = "— Shashwat Shinghal, Creator of ScopeKit";

export const STORY_LINKS: { label: string; href: string }[] = [
  {
    "label": "GitHub",
    "href": "https://github.com/shashwat2048/scopekit"
  },
  {
    "label": "Agensi",
    "href": "https://www.agensi.io/skills/scopekit"
  },
  {
    "label": "Release v2.1.2",
    "href": "https://github.com/shashwat2048/scopekit/releases/tag/v2.1.2"
  }
];

export const TIMELINE_TITLE = "Release timeline";

export const TIMELINE: TimelineEntry[] = [
  {
    "date": "December 18, 2026",
    "milestone": "The personal experiment",
    "description": "A better Cursor setup for everyday backend development."
  },
  {
    "date": "December 21–22 · v1.0–1.2",
    "milestone": "The open-source launch",
    "description": "Universal engineering toolkit, frontend workflows, GitHub and Agensi."
  },
  {
    "date": "December 23 · v1.3–1.3.1",
    "milestone": "The reality check",
    "description": "Benchmarks expose unnecessary overhead and challenge the original hypothesis."
  },
  {
    "date": "December 24 · v2.0–2.1.1",
    "milestone": "The rethink",
    "description": "Simplification, on-demand tools and lightweight agent awareness."
  },
  {
    "date": "December 24 · v2.1.2",
    "milestone": "The promising result",
    "description": "0/35 → 34/35 related checks passed on one difficult backend benchmark."
  }
];

export const MAKER = {
  name: "Shashwat Shinghal",
  title: "Shashwat Shinghal",
  intro:
    "Hi, I'm Shashwat. I'm a software engineer, and I built ScopeKit to fix a problem in my own workday. Then I benchmarked it in public and rebuilt it around the part that worked.",
  sections: [
    {
      title: "My day job",
      body: "When this began, in December 2026, I was building backend systems at Biffle with Django, PostgreSQL, Redis and Celery. I used Cursor, Claude Code and Codex every day, and kept giving them the same instructions about transactions, retries and testing.",
    },
    {
      title: "What I made",
      body: "ScopeKit began as my own Cursor setup, with no product idea or business plan. It grew into 27 workflows. Then I tested it, stripped it back and kept what helped: four checks that catch the bugs nobody reported.",
    },
    {
      title: "Why it's open source",
      body: "The code, the methods and the benchmark data are public. Inspect it, experiment with it, challenge it.",
    },
  ],
  quote:
    "I would rather have a small open-source project with honest, reproducible evidence than make extraordinary claims I cannot support.",
  links: [
    { label: "My GitHub", href: "https://github.com/shashwat2048" },
    { label: "ScopeKit on GitHub", href: "https://github.com/shashwat2048/scopekit" },
    { label: "Shashwat Ships on YouTube", href: "https://www.youtube.com/@shashwatshinghal2048" },
    { label: "ScopeKit on Agensi", href: "https://agensi.io/skills/scopekit" },
    { label: "The story behind ScopeKit", href: "/story" },
  ],
};
