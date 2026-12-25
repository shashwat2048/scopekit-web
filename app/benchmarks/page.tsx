import Link from "next/link";
import { ChartFrame, DataTable, PointsGrid, PointsTotals, RoundsChart, SideMark } from "@/components/charts";
import { of, signed, unbroken, verdictName } from "@/components/charts/format";
import { JsonLd } from "@/components/JsonLd";
import { Button, Container, Disclosure, Section, Sticker } from "@/components/ui";
import { BENCHMARK_PAGE, LIMITS, CHECKLIST_ROUNDS, EARLIER_ROUNDS, OTHER_COMPARISONS, POINTS_TASK, SUMMARY, type Round } from "@/content/benchmarks";
import { BUG_HUNT } from "@/content/bugs";
import { pageMetadata } from "@/lib/seo";
import "@/components/charts/charts.css";

export const metadata = pageMetadata("/benchmarks");

const { points, rounds, earlier, commands, links } = BENCHMARK_PAGE;
const report = links[1];
const { action } = BUG_HUNT.end;

const SIDES = { without: "Plain Claude Code", with: "With the ScopeKit rule" };

const comparisonColumns = [
  { label: "Comparison", wide: true },
  { label: "Model" },
  { label: "Sessions each side", number: true },
  { label: "Without", number: true },
  { label: "With", number: true },
  { label: "Points", number: true },
  { label: "p", number: true },
  { label: "Verdict", wide: true },
  { label: "Caveat", wide: true },
];

const comparisonRow = (round: Round) => [
  `${round.title} (${unbroken(round.round)})`,
  unbroken(round.model),
  round.sessionsPerArm,
  `${round.withoutPercent}%`,
  `${round.withPercent}%`,
  signed(round.points),
  round.pLabel.replace("=", ""),
  // One verdict sentence already opens with the verdict itself.
  round.verdictText.startsWith(verdictName[round.verdict])
    ? round.verdictText
    : `${verdictName[round.verdict]}. ${round.verdictText}`,
  round.caveat,
];

function Rounds({ title, rounds, className }: { title: string; rounds: Round[]; className?: string }) {
  return (
    <ChartFrame
      className={className}
      title={title}
      read={
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <li className="flex items-center gap-2">
            <SideMark side="without" className="size-6" /> {SIDES.without}
          </li>
          <li className="flex items-center gap-2">
            <SideMark side="with" className="size-6" /> With ScopeKit
          </li>
          <li>Open a row for its details and every session.</li>
        </ul>
      }
      summary={rounds
        .map(
          (round) =>
            `${round.title}, ${round.model}: ${round.withoutPercent} percent without, ${round.withPercent} percent with. ${verdictName[round.verdict]}.`,
        )
        .join(" ")}
      source={report}
      table={<DataTable caption={title} columns={comparisonColumns} rows={rounds.map(comparisonRow)} />}
    >
      <RoundsChart rounds={rounds} />
    </ChartFrame>
  );
}

export default function BenchmarksPage() {
  const [titleStart, titleEnd] = BENCHMARK_PAGE.title.split(/ (?=to )/);

  return (
    <>
      <JsonLd page="/benchmarks" />

      <Section id="top" ground="gold" className="border-t-0 pt-[calc(var(--nav-h)+var(--space-block))]">
        <Container stage className="flex flex-col gap-(--space-head)">
          {/* The two figures are the page, so they fill the width, or the height of a short screen. */}
          <h1 className="text-[length:clamp(3rem,min(14.4vw,26svh),16rem)] leading-[0.95] max-lg:text-[length:14.4vw]">
            <span className="block whitespace-nowrap">{titleStart}</span>{" "}
            <span className="block whitespace-nowrap">{titleEnd}</span>
          </h1>
          <div className="grid-page">
            <p className="text-lead lg:col-span-5">{BENCHMARK_PAGE.intro}</p>
            <p className="text-lead lg:col-span-5">{BENCHMARK_PAGE.scope}</p>
            <div className="lg:col-span-2 lg:justify-self-end">
              <Sticker colour="lime" tilt={6} className="pop-in display text-heading">
                {SUMMARY.sessions} sessions
              </Sticker>
            </div>
          </div>
        </Container>
      </Section>

      <Section id="points" ground="cream" edge="ears" edgeAt="80%">
        <Container>
          <div className="grid-page items-end">
            <h2 className="max-w-none lg:col-span-8">{points.title}</h2>
            <p className="text-lead lg:col-span-4">{points.body}</p>
          </div>
          <ChartFrame
            className="mt-(--space-head)"
            title="Related bugs caught"
            read={<p>One square is one Haiku 5.5 session. Filled means caught, a cross means missed. Caught ones come first.</p>}
            summary={`Plain Claude Code caught ${of(POINTS_TASK.without.related)}. With the ScopeKit rule it was ${of(POINTS_TASK.with.related)}. Both sides fixed the reported bug in every session.`}
            aside={<PointsTotals totals={{ without: POINTS_TASK.without.related, with: POINTS_TASK.with.related }} labels={SIDES} />}
            source={report}
            table={
              <DataTable
                caption="Sessions that caught each related bug"
                columns={[
                  { label: "Bug", wide: true },
                  { label: SIDES.without, number: true },
                  { label: SIDES.with, number: true },
                  { label: "Earlier trial, no rule", number: true },
                ]}
                rows={[
                  ...POINTS_TASK.checks.map((check) => [check.title, of(check.without), of(check.with), of(check.screen)]),
                  ["All five", of(POINTS_TASK.without.related), of(POINTS_TASK.with.related), of(POINTS_TASK.screen.related)],
                ]}
              />
            }
          >
            <PointsGrid checks={POINTS_TASK.checks} labels={SIDES} />
            <div className="border-t-2 border-line pt-6">
              <p>{points.screenNote}</p>
            </div>
          </ChartFrame>
        </Container>
      </Section>

      <Section id="rounds" ground="ink" edge="fold">
        <Container>
          <div className="grid-page items-end">
            <h2 className="max-w-none lg:col-span-7">{rounds.title}</h2>
            <p className="text-lead lg:col-span-5">{rounds.lead}</p>
          </div>
          <Rounds title="Related failures caught with the checklist" rounds={CHECKLIST_ROUNDS} className="mt-(--space-head)" />
          <div className="grid-page mt-(--space-block) text-small text-fg-muted">
            <p className="lg:col-span-6">{rounds.body}</p>
            <p className="lg:col-span-5 lg:col-start-8">{rounds.pExplainer}</p>
          </div>
          <div className="mt-(--space-block)">
            <Disclosure question={earlier.title}>
              <p className="max-w-none">
                {earlier.body}{" "}
                <Link className="link text-fg" href={earlier.action.href}>
                  {earlier.action.label}
                </Link>
              </p>
              <Rounds title="Related failures caught, earlier versions" rounds={EARLIER_ROUNDS} className="mt-8" />
            </Disclosure>
          </div>
        </Container>
      </Section>

      <Section id="commands" ground="lime" edge="lens">
        <Container className="grid-page items-end">
          <h2 className="max-w-none text-hero lg:col-span-8">{commands.title}</h2>
          <div className="flex flex-col items-start gap-6 lg:col-span-4">
            <p className="text-lead">{commands.body}</p>
            <Button href={action.href}>{action.label}</Button>
          </div>
        </Container>
      </Section>

      <Section id="method" ground="cream" edge="ears" edgeAt="16%">
        <Container>
          <h2 className="sr-only">Method and raw data</h2>
          <ul className="border-t-2 border-line">
            {links.map((link) => (
              <li key={link.href} className="border-line not-first:border-t-2">
                <a
                  href={link.href}
                  className="display block py-5 text-shout leading-tight hover:bg-fg hover:text-bg focus-visible:bg-fg focus-visible:text-bg lg:px-6 lg:py-6"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <Disclosure question={LIMITS.title}>
            <ul className="grid gap-x-10 gap-y-4 lg:grid-cols-2">
              {LIMITS.items.map((item) => (
                <li key={item} className="max-w-(--measure)">
                  {item}
                </li>
              ))}
            </ul>
          </Disclosure>
          <Disclosure question={BENCHMARK_PAGE.otherTitle}>
            <DataTable
              caption={BENCHMARK_PAGE.otherTitle}
              columns={comparisonColumns}
              rows={OTHER_COMPARISONS.map((round) => {
                const [name, ...rest] = comparisonRow(round);
                return [`${name}. ${round.withoutLabel} against ${round.withLabel}.`, ...rest];
              })}
            />
          </Disclosure>
        </Container>
      </Section>
    </>
  );
}
