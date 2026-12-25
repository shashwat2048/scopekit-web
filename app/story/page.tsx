import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { still } from "@/components/home/still";
import { Chapter, ChapterTitle } from "@/components/story/Chapter";
import { Flight } from "@/components/story/Flight";
import { plain, Prose, Pull, Rich } from "@/components/story/Prose";
import { EvenTable, LoudTable } from "@/components/story/Results";
import { Timeline } from "@/components/story/Timeline";
import styles from "@/components/story/story.module.css";
import { Container, cx, Section } from "@/components/ui";
import {
  FAILED_BENCHMARK_ID,
  STORY_LINKS,
  STORY_SECTIONS,
  STORY_SIGNATURE,
  STORY_SUBTITLE,
  STORY_TITLE,
  WHAT_I_LEARNED,
  type StoryBlock,
  type StorySection,
} from "@/content/story";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/story");

/** Finds a section by its number, or a passage by how it starts, so a change in the text cannot pass unseen. */
function section(number: string): StorySection {
  const found = STORY_SECTIONS.find((item) => item.number === number);
  if (!found) throw new Error(`Section ${number} is missing from content/story.ts`);
  return found;
}

function split(blocks: StoryBlock[], start: string): [StoryBlock[], StoryBlock, StoryBlock[]] {
  const at = blocks.findIndex((block) => block.type === "paragraph" && plain(block.text).startsWith(start));
  if (at < 0) throw new Error(`No paragraph in content/story.ts starts with "${start}"`);
  return [blocks.slice(0, at), blocks[at], blocks.slice(at + 1)];
}

function splitType<T extends StoryBlock["type"]>(blocks: StoryBlock[], type: T) {
  const at = blocks.findIndex((block) => block.type === type);
  if (at < 0) throw new Error(`A ${type} is missing from content/story.ts`);
  return [blocks.slice(0, at), blocks[at] as Extract<StoryBlock, { type: T }>, blocks.slice(at + 1)] as const;
}

export default function StoryPage() {
  const naming = split(section("03").blocks, "I called it");
  const questions = split(section("04").blocks, "Could additional instructions");
  const checks = splitType(section("07").blocks, "list");
  const learned = split(WHAT_I_LEARNED.blocks, "AI coding agents are becoming");

  return (
    <>
      <JsonLd page="/story" />
      <Section id="story" ground="lime" className={cx("straddle", styles.header)}>
        <Container stage className="relative z-1 h-full">
          <div className="grid-page">
            <div className={styles.title}>
              <h1 className="max-w-[5.4em]">{STORY_TITLE}</h1>
              <p className="mt-5 font-bold">
                By{" "}
                <Link className="link" href="/shashwat-shinghal">
                  Shashwat Shinghal
                </Link>
              </p>
            </div>
            <p className="text-lead lg:col-span-5 lg:col-start-8">{STORY_SUBTITLE}</p>
          </div>
        </Container>
        <Flight still={still("plane")} />
      </Section>

      <Section id="beginnings" ground="cream" className="straddled">
        <Container>
          <Chapter section={section("01")}>
            <Prose blocks={section("01").blocks} />
          </Chapter>
          <Chapter section={section("02")}>
            <Prose blocks={section("02").blocks} />
          </Chapter>
          <Chapter section={section("03")}>
            <Prose blocks={naming[0]} />
            <Pull block={naming[1]} className="my-(--space-block) text-title" />
            <Prose blocks={naming[2]} />
          </Chapter>
        </Container>
      </Section>

      <Section id="question" ground="ink" edge="lens">
        <Container className="grid-page">
          <ChapterTitle section={section("04")} className="lg:col-span-7" />
          <Prose blocks={questions[0]} className="lg:col-span-7 lg:col-start-6" />
          <Pull block={questions[1]} className="py-(--space-head) text-shout lg:col-span-10 lg:col-start-3" />
          <Prose blocks={questions[2]} className="lg:col-span-7 lg:col-start-6" />
        </Container>
      </Section>

      <FailedBenchmark />

      <Section id="version-two" ground="cream">
        <Container>
          <Chapter section={section("06")}>
            <Prose blocks={section("06").blocks} />
          </Chapter>
        </Container>
      </Section>

      <Section id="results" ground="ink" edge="ears" edgeAt="65%">
        <Container>
          <Chapter section={section("07")}>
            <Prose blocks={checks[0]} />
          </Chapter>
          <div className="grid-page my-(--space-head)">
            <ol className={cx("lg:col-span-9 lg:col-start-4", styles.checks)}>
              {checks[1].items.map((item) => (
                <li key={plain(item)}>
                  <Rich text={item} />
                </li>
              ))}
            </ol>
          </div>
          <div className="grid-page">
            <Prose blocks={checks[2]} className="lg:col-span-7 lg:col-start-6" />
          </div>
          <Measurable />
        </Container>
      </Section>

      <Section id="today" ground="gold" edge="lens">
        <Container>
          <Chapter section={section("09")} swapped>
            <Prose blocks={section("09").blocks} />
          </Chapter>
          <Chapter section={section("10")} swapped>
            <Prose blocks={section("10").blocks} />
          </Chapter>
        </Container>
      </Section>

      <Section id="lesson" ground="cream">
        <Container>
          <Chapter section={WHAT_I_LEARNED}>
            <Prose blocks={learned[0]} />
          </Chapter>
          <div className="grid-page mt-(--space-head)">
            <Pull block={learned[1]} className="text-title lg:col-span-11" />
            <div className="lg:col-span-7 lg:col-start-6">
              <Prose blocks={learned[2]} />
              <p className="mt-8 text-lead font-bold">{STORY_SIGNATURE}</p>
              <ul className="mt-4 flex flex-wrap gap-x-6">
                {STORY_LINKS.map(({ label, href }) => (
                  <li key={href}>
                    <a className="link inline-block py-2" href={href}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </Section>

      <Section id="release-timeline" ground="lime" edge="fold" aria-labelledby="release-timeline-title">
        <Container>
          <Timeline />
        </Container>
      </Section>

      <div className={styles.progress} aria-hidden="true" />
    </>
  );
}

/** 05. The loudest section on the page, on purpose. */
function FailedBenchmark() {
  const failed = STORY_SECTIONS.find((item) => item.id === FAILED_BENCHMARK_ID) ?? section("05");
  const [[verdict, ...setup], table, after] = splitType(failed.blocks, "table");
  const [before, irony, rest] = split(after, "The irony was painful.");

  return (
    <Section id="failed-benchmark" ground="orange" edge="fold">
      <Container>
        <ChapterTitle section={failed} className="max-w-none text-hero" />
        <div className="grid-page mt-(--space-head) mb-(--space-block) items-end">
          <Pull block={verdict} className="text-shout lg:col-span-5" />
          <Prose blocks={setup} className="lg:col-span-7 lg:col-start-6" />
        </div>
        <LoudTable table={table} />
        <div className="grid-page mt-(--space-head)">
          <Prose blocks={before} className="lg:col-span-7 lg:col-start-6" />
          <Pull block={irony} className="py-(--space-block) text-title lg:col-span-12" />
          <Prose blocks={rest} className="lg:col-span-7 lg:col-start-6" />
        </div>
      </Container>
    </Section>
  );
}

/** 08. The win. */
function Measurable() {
  const chapter = section("08");
  const [intro, heading, afterHeading] = splitType(chapter.blocks, "heading");
  const [, table, afterTable] = splitType(afterHeading, "table");

  return (
    <div className={styles.chapter} style={{ marginTop: "var(--space-section)" }}>
      <Chapter section={chapter}>
        <Prose blocks={intro} />
      </Chapter>
      <h3 id="points-table" className="mt-(--space-head) mb-6">
        {heading.text}
      </h3>
      <EvenTable table={table} labelledBy="points-table" />
      <div className="grid-page mt-(--space-head)">
        <Prose blocks={afterTable} className={cx("lg:col-span-7 lg:col-start-6", styles.plain)} />
      </div>
    </div>
  );
}
