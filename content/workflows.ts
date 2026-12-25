// All 27 workflows, grouped and described as in the ScopeKit README, with plainer group names. Links point at v2.1.2.

export type Workflow = { name: string; description: string; href: string };
export type WorkflowGroup = { title: string; workflows: Workflow[] };

const skill = (name: string) =>
  `https://github.com/shashwat2048/scopekit/blob/v2.1.2/skills/${name}/SKILL.md`;

export const WORKFLOW_GROUPS: WorkflowGroup[] = [
  {
    title: "Understand a codebase",
    workflows: [
      { name: "repo-map", description: "Get oriented in a new project.", href: skill("repo-map") },
      { name: "how", description: "Trace behavior or ownership.", href: skill("how") },
      { name: "why", description: "Investigate past decisions.", href: skill("why") },
      { name: "teach", description: "Explain a subsystem to a learner.", href: skill("teach") },
    ],
  },
  {
    title: "Backend work",
    workflows: [
      { name: "backend-systems", description: "Change services, data or workers.", href: skill("backend-systems") },
      { name: "performance", description: "Improve measured latency, throughput or memory.", href: skill("performance") },
      { name: "security-review", description: "Check trust boundaries defensively.", href: skill("security-review") },
    ],
  },
  {
    title: "Design and frontend",
    workflows: [
      { name: "ss-frontend", description: "Design, build or redesign web UI.", href: skill("ss-frontend") },
      { name: "designer", description: "Choose a site's identity and layout.", href: skill("designer") },
      { name: "animator", description: "Design motion or scroll scenes.", href: skill("animator") },
      { name: "design-library", description: "Compare UI systems and visual resources.", href: skill("design-library") },
      { name: "visualize", description: "Explain data or a mechanism visually.", href: skill("visualize") },
      { name: "sprite-stacking", description: "Build a layered sprite turntable.", href: skill("sprite-stacking") },
      { name: "ui-review", description: "Critique rendered UI.", href: skill("ui-review") },
    ],
  },
  {
    title: "Plan and ship features",
    workflows: [
      { name: "ss-fullstack", description: "Change a contract across UI and server.", href: skill("ss-fullstack") },
      { name: "architect", description: "Compare system designs.", href: skill("architect") },
      { name: "plan", description: "Break down a complex task.", href: skill("plan") },
      { name: "sharpen", description: "Rewrite a request as a clear brief.", href: skill("sharpen") },
      { name: "delivery", description: "Assess a PR, release or migration.", href: skill("delivery") },
    ],
  },
  {
    title: "Debug and review",
    workflows: [
      { name: "diagnose", description: "Isolate a failure or flaky result.", href: skill("diagnose") },
      { name: "tdd", description: "Reproduce a defect with a test.", href: skill("tdd") },
      { name: "verification", description: "Plan tests and regression coverage.", href: skill("verification") },
      { name: "ss-review", description: "Review changes and edge cases.", href: skill("ss-review") },
      { name: "interrogate", description: "Challenge a design or diff.", href: skill("interrogate") },
      { name: "maintenance", description: "Refactor code or change dependencies.", href: skill("maintenance") },
    ],
  },
  {
    title: "Writing",
    workflows: [
      { name: "docs", description: "Write technical docs or a handoff.", href: skill("docs") },
      { name: "unslop", description: "Edit prose for clarity.", href: skill("unslop") },
    ],
  },
];

export const WORKFLOW_COUNT = WORKFLOW_GROUPS.reduce((n, group) => n + group.workflows.length, 0);
