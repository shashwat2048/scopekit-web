// Computes the benchmark data the site shows from ScopeKit's published session records.
// Usage: node scripts/build-benchmarks.mjs /path/to/scopekit
// Every comparison is checked against the repo's own report. A mismatch stops the build
// and leaves the previous output alone.
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = process.argv[2];
if (!repo) {
  console.error("Usage: node scripts/build-benchmarks.mjs /path/to/scopekit");
  process.exit(1);
}
const out = join(dirname(fileURLToPath(import.meta.url)), "../content/benchmarks.generated.json");
const read = (path) => readFileSync(join(repo, path), "utf8");
const readRows = (path) => read(path).trim().split("\n").map((line) => JSON.parse(line));
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
const round = (x, digits) => Number(x.toFixed(digits));
// Exact halves go to the even number, as in the Python report, so 62.5 shows as 62.
const percent = (x) => {
  const v = x * 100;
  const low = Math.floor(v);
  return v - low === 0.5 ? low + (low % 2 === 0 ? 0 : 1) : Math.round(v);
};
const problems = [];
const expect = (what, got, want) => {
  if (got !== want) problems.push(`${what}: computed ${got}, published ${want}`);
};

// Aware benchmark -----------------------------------------------------------

const AWARE = "benchmarks/aware_ab";
const rows = readRows(`${AWARE}/results.jsonl`);
const report = read(`${AWARE}/report.txt`);

const count = (row, kind) => {
  const values = Object.entries(row.checks).filter(([k]) => k.startsWith(`test_${kind}_`));
  return { passed: values.filter(([, ok]) => ok).length, total: values.length };
};
const share = (row, kind) => {
  const c = count(row, kind);
  return c.passed / c.total;
};

// `line` is how the matching line in report.txt starts, after trimming.
const COMPARISONS = [
  { id: "r1", line: "PRIMARY 2.1.1 against stock", without: "stock", with: "aware", models: ["haiku", "opus"] },
  { id: "r1-haiku", line: "Haiku only", without: "stock", with: "aware", models: ["haiku"] },
  { id: "r1-opus", line: "Opus only", without: "stock", with: "aware", models: ["opus"] },
  { id: "r1-vs-210", line: "SECONDARY 2.1.1 against 2.1.0, Haiku", without: "aware210", with: "aware", models: ["haiku"] },
  { id: "r1-210", line: "2.1.0 against stock, Haiku", without: "stock", with: "aware210", models: ["haiku"] },
  { id: "r1-vs-131", line: "SECONDARY 2.1.1 against 1.3.1, Haiku", without: "kit131", with: "aware", models: ["haiku"] },
  { id: "r1-131", line: "1.3.1 against stock, Haiku", without: "stock", with: "kit131", models: ["haiku"] },
  { id: "r2-checklist-haiku", line: "ROUND 2 inline checklist against stock, Haiku", without: "stock2", with: "inline", models: ["haiku"] },
  { id: "r2-note-haiku", line: "full risk note against stock, Haiku", without: "stock2", with: "note", models: ["haiku"] },
  { id: "r2-checklist-opus", line: "inline checklist against stock, Opus", without: "stock2", with: "inline", models: ["opus"] },
  { id: "r3", line: "ROUND 3 proposed 2.1.2 rule against stock, new app, Haiku", without: "stock3", with: "aware212", models: ["haiku"] },
  { id: "r3-typo", line: "trivial typo, Haiku", without: "stock3", with: "aware212", models: ["haiku"], typo: true },
  { id: "r4", line: "ROUND 4 proposed 2.1.2 rule against stock, third app, Haiku", without: "stock4", with: "aware212", models: ["haiku"] },
  { id: "fullstack", line: "EXPLORATORY full-stack task, Sonnet", without: "stock", with: "aware", models: ["sonnet"] },
];

function compare(c) {
  // Same rule as analyze.py: only repetitions that both arms completed, grouped by model and task.
  const cells = new Map();
  for (const r of rows) {
    if (r.status !== "complete" || !c.models.includes(r.model) || (r.task === "typo") !== Boolean(c.typo)) continue;
    if (r.arm !== c.without && r.arm !== c.with) continue;
    const key = [r.model, r.task, r.rep].join("|");
    cells.set(key, { ...cells.get(key), [r.arm]: r });
  }
  const groups = new Map();
  for (const pair of cells.values()) {
    const [a, b] = [pair[c.without], pair[c.with]];
    if (!a || !b) continue;
    const key = `${a.model}|${a.task}`;
    if (!groups.has(key)) groups.set(key, { model: a.model, task: a.task, without: [], with: [] });
    groups.get(key).without.push(a);
    groups.get(key).with.push(b);
  }
  const g = [...groups.values()];
  const average = (side, kind) => mean(g.map((x) => mean(x[side].map((r) => share(r, kind)))));
  const before = average("without", "fail");
  const after = average("with", "fail");
  const cost = mean(g.map((x) => median(x.with.map((r) => r.cost_usd)) / median(x.without.map((r) => r.cost_usd)))) - 1;
  const sessionsPerArm = g.reduce((n, x) => n + x.without.length, 0);

  const line = report.split("\n").map((l) => l.trim()).find((l) => l.startsWith(`${c.line}:`));
  const m = line?.match(/: (\d+) pairs, related (\d+)% -> (\d+)% \(([+-]\d+) points, p=([\d.]+)\), requested ([+-]\d+), cost ([+-]\d+)%, signal=(\w+), worth cost=(\w+)/);
  if (!m) throw new Error(`No line in report.txt for ${c.id}`);
  const result = {
    id: c.id,
    withoutArm: c.without,
    withArm: c.with,
    sessionsPerArm,
    withoutPercent: percent(before),
    withPercent: percent(after),
    points: percent(after - before),
    // The permutation test uses Python's random generator, so p comes from report.txt.
    p: Number(m[5]),
    costChangePercent: percent(cost),
    signal: m[8] === "True",
    worthCost: m[9] === "True",
  };
  expect(`${c.id} pairs`, sessionsPerArm, Number(m[1]));
  expect(`${c.id} without`, result.withoutPercent, Number(m[2]));
  expect(`${c.id} with`, result.withPercent, Number(m[3]));
  expect(`${c.id} points`, result.points, Number(m[4]));
  expect(`${c.id} requested`, percent(average("with", "core") - average("without", "core")), Number(m[6]));
  expect(`${c.id} cost`, result.costChangePercent, Number(m[7]));
  return {
    ...result,
    sessions: g.flatMap((x) =>
      ["without", "with"].flatMap((side) =>
        x[side].map((r) => ({
          side,
          model: r.model,
          task: r.task,
          rep: r.rep,
          relatedPassed: count(r, "fail").passed,
          relatedTotal: count(r, "fail").total,
          costUsd: round(r.cost_usd, 6),
          seconds: round(r.duration_s, 1),
        })),
      ),
    ),
  };
}

const comparisons = COMPARISONS.map(compare);

// Points task, check by check. The keys match `test` in content/bugs.ts.
const pointsRows = (arm) => rows.filter((r) => r.task === "points" && r.arm === arm && r.status === "complete");
const arms = { without: pointsRows("stock4"), with: pointsRows("aware212"), screen: pointsRows("screen") };
const tally = (list, test) => ({ passed: list.filter((r) => r.checks[test]).length, total: list.length });
const total = (list, kind) =>
  list.reduce((sum, r) => ({ passed: sum.passed + count(r, kind).passed, total: sum.total + count(r, kind).total }), { passed: 0, total: 0 });
const tests = Object.keys(arms.without[0].checks).filter((k) => k.startsWith("test_fail_")).sort();
const side = (list) => ({
  sessions: list.length,
  requestedFixed: list.filter((r) => share(r, "core") === 1).length,
  related: total(list, "fail"),
  medianCostUsd: round(median(list.map((r) => r.cost_usd)), 4),
  medianSeconds: round(median(list.map((r) => r.duration_s)), 1),
});
const points = {
  without: side(arms.without),
  with: side(arms.with),
  screen: side(arms.screen),
  checks: tests.map((test) => ({
    test,
    without: tally(arms.without, test),
    with: tally(arms.with, test),
    screen: tally(arms.screen, test),
  })),
};

expect("sessions", `${rows.length} sessions, ${rows.filter((r) => r.status === "complete").length} complete`, report.split("\n")[0]);

const summary = {
  sessions: rows.length,
  complete: rows.filter((r) => r.status === "complete").length,
  requestedFixed: rows.filter((r) => share(r, "core") === 1).length,
  ranScopeKitCommand: rows.filter((r) => r.kit_cli > 0).length,
  estimatedCostUsd: round(rows.reduce((sum, r) => sum + r.cost_usd, 0), 2),
};

// v1.3.0 pilot ----------------------------------------------------------------

const PILOT = "benchmarks/agent_ab";
const attempts = readRows(`${PILOT}/results/attempts.jsonl`);
const tasks = Object.fromEntries(JSON.parse(read(`${PILOT}/tasks.json`)).map((t) => [t.id, t]));
const solved = (r) => {
  const edit = tasks[r.task].kind === "edit";
  const required = edit ? Object.keys(r.checks).filter((k) => k.startsWith("test_core_")) : tasks[r.task].must;
  return (edit || r.tree_unchanged === true) && required.length > 0 && required.every((k) => r.checks[k]);
};
const slot = (r) => [r.model, r.task, r.rep].join("|");
const kit = new Map(attempts.filter((r) => r.arm === "kit" && r.status === "complete").map((r) => [slot(r), r]));
const pairs = attempts
  .filter((r) => r.arm === "stock" && r.status === "complete" && kit.has(slot(r)))
  .map((a) => {
    const b = kit.get(slot(a));
    return {
      model: a.model,
      task: a.task,
      rep: a.rep,
      withoutSolved: solved(a),
      withSolved: solved(b),
      withoutCostUsd: round(a.cost_usd, 6),
      withCostUsd: round(b.cost_usd, 6),
      withoutSeconds: round(a.duration_s, 1),
      withSeconds: round(b.duration_s, 1),
    };
  });
const complete = attempts.filter((r) => r.status === "complete");
const pilot = {
  attempts: attempts.length,
  completed: complete.length,
  pairs: pairs.length,
  sameOutcome: pairs.filter((p) => p.withoutSolved === p.withSolved).length,
  withoutSolved: pairs.filter((p) => p.withoutSolved).length,
  withSolved: pairs.filter((p) => p.withSolved).length,
  costlier: pairs.filter((p) => p.withCostUsd > p.withoutCostUsd).length,
  slower: pairs.filter((p) => p.withSeconds > p.withoutSeconds).length,
  ranScopeKitCommand: complete.filter((r) => r.kit_cli > 0).length,
  pairRows: pairs,
};
const final = read(`${PILOT}/results/final.md`);
const claim = final.match(/cost more on (\d+) of (\d+) pairs and took longer on (\d+)/);
const same = final.match(/same core verdict on each of (\d+) matched repetitions/);
const perModel = [...final.matchAll(/^\| claude-\S+ \| (\d+)\/(\d+) \| (\d+)\/(\d+) \|/gm)];
if (!claim || !same || perModel.length !== 3) throw new Error("final.md has changed shape");
const add = (i) => perModel.reduce((n, m) => n + Number(m[i]), 0);
expect("pilot costlier", pilot.costlier, Number(claim[1]));
expect("pilot pairs", pilot.pairs, Number(claim[2]));
expect("pilot slower", pilot.slower, Number(claim[3]));
expect("pilot same outcome", pilot.sameOutcome, Number(same[1]));
expect("pilot stock solved", pilot.withoutSolved, add(1));
expect("pilot kit solved", pilot.withSolved, add(3));

if (problems.length) {
  console.error(`Stopped. Computed figures disagree with the published reports:\n${problems.join("\n")}`);
  process.exit(1);
}
const temporary = `${out}.tmp`;
writeFileSync(temporary, `${JSON.stringify({ summary, comparisons, points, pilot }, null, 1)}\n`);
renameSync(temporary, out);
console.log(`Wrote ${out}: ${comparisons.length} comparisons and ${pilot.pairs} pilot pairs, all matching the published reports.`);
