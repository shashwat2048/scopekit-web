"use client";

import dynamic from "next/dynamic";
import { useCallback, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { Bubble, Button, Container, cx, Section, Star } from "@/components/ui";
import { BUG_HUNT, BUGS, type BugId } from "@/content/bugs";
import { CHECKS, PROOF, SECTION_IDS } from "@/content/home";
import { SceneFrame } from "./SceneFrame";

const BugHuntScene = dynamic(() => import("@/components/three/BugHuntScene"), { ssr: false });

const ALL = BUGS.map((bug) => bug.id);
const bugById = (id: BugId) => BUGS[ALL.indexOf(id)];

/** What the card in the game window is about. */
type Note = { kind: "hint" | "found"; id: BugId } | null;

export function BugHunt({ still }: { still?: string }) {
  const [found, setFound] = useState<BugId[]>([]);
  const [note, setNote] = useState<Note>(null);
  const [revealed, setRevealed] = useState(false);
  const keys = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const done = found.length === BUGS.length;
  // Revealing shows every bug without catching any, so the score stays the visitor's own.
  const over = done || revealed;

  // The hint and reveal keys trade places with the reset key. Focus on a key that goes
  // moves to the one that comes.
  const noteFocus = () => {
    moveFocus.current = keys.current?.contains(document.activeElement) ?? false;
  };
  useLayoutEffect(() => {
    if (moveFocus.current) keys.current?.querySelector("button")?.focus({ preventScroll: true });
    moveFocus.current = false;
  }, [over]);

  const find = useCallback(
    (id: string) => {
      const bug = BUGS.find((b) => b.id === id);
      if (bug && revealed) setNote({ kind: "found", id: bug.id });
      if (!bug || revealed || found.includes(bug.id)) return;
      const next = [...found, bug.id];
      if (next.length === BUGS.length) noteFocus();
      setFound(next);
      // The last find opens the end state instead of its own text.
      setNote(next.length === BUGS.length ? null : { kind: "found", id: bug.id });
    },
    [found, revealed],
  );

  function pressSlot(id: BugId) {
    if (over || found.includes(id)) setNote({ kind: "found", id });
    else if (note?.kind === "hint" && note.id === id) find(id);
    else setNote({ kind: "hint", id });
  }

  function hint() {
    const left = ALL.filter((id) => !found.includes(id));
    if (!left.length) return;
    const at = note?.kind === "hint" ? left.indexOf(note.id) : -1;
    setNote({ kind: "hint", id: left[(at + 1) % left.length] });
  }

  function reveal() {
    noteFocus();
    setRevealed(true);
    setNote(null);
  }

  function reset(event: MouseEvent) {
    // The second half of a double click on "Show me all five" lands here.
    if (event.detail > 1) return;
    noteFocus();
    // After a reveal the hunt goes on from where it was. After a full score it starts over.
    if (done) setFound([]);
    setRevealed(false);
    setNote(null);
  }

  const endTitle = revealed ? BUG_HUNT.end.revealedTitle : BUG_HUNT.end.title;
  const status = over
    ? note
      ? bugById(note.id).title
      : done
        ? `${BUG_HUNT.progress(found.length)}. ${endTitle}`
        : endTitle
    : note?.kind === "found"
      ? `${BUG_HUNT.progress(found.length)}. ${bugById(note.id).title}`
      : note
        ? BUG_HUNT.hints[note.id]
        : "";

  return (
    <Section id={SECTION_IDS.bugHunt} ground="gold" edge="ears" edgeAt="34%" className="straddled">
      <Container>
        <div className="grid-page">
          <div className="lg:col-span-8">
            <h2>{BUG_HUNT.title}</h2>
            <p className="mt-6 text-lead">{BUG_HUNT.intro}</p>
          </div>
          <div className="self-end lg:col-span-4">
            <p className="mb-3 font-bold">{BUG_HUNT.reportLabel}</p>
            <Bubble tail="none">{BUG_HUNT.report}</Bubble>
          </div>
        </div>
      </Container>

      <Container stage className="mt-(--space-head)">
        <div id="play" className="hunt-window">
        <div className="hunt-stage panel on-cream">
          <SceneFrame still={still} alt="" className="absolute inset-0">
            <BugHuntScene found={found} revealed={revealed} onFind={find} />
          </SceneFrame>
          <div className="hunt-agent">
            <Bubble key={found.length} className="pop-in origin-bottom-left">
              {BUG_HUNT.agentReplies[found.length]}
            </Bubble>
          </div>
          <p className="hunt-score tabular">{BUG_HUNT.progress(found.length)}</p>
        </div>
          {/* Over the empty corner of the town on wide screens, right under it on phones. */}
          <div className="hunt-note on-cream">
            <Finding note={note} end={over ? (done ? BUG_HUNT.end.card : BUG_HUNT.end.revealedCard) : undefined} />
          </div>
        </div>
        <p className="mt-3 max-w-none text-small text-fg-muted">{BUG_HUNT.agentNote}</p>
      </Container>

      <Container stage className="mt-6">
        {/* A held Enter key must not run through several steps of the game. */}
        <div
          className="needs-js flex flex-wrap items-center justify-between gap-x-8 gap-y-5"
          onKeyDown={(event) => event.repeat && event.key === "Enter" && event.preventDefault()}
        >
          <ul className="hunt-tray">
            {BUGS.map((bug, i) => {
              const caught = found.includes(bug.id);
              return (
                <li key={bug.id}>
                  <button
                    type="button"
                    className="lens hunt-slot"
                    data-found={caught || undefined}
                    aria-label={`Bug ${i + 1}, ${caught ? `found: ${bug.title}` : revealed ? `revealed: ${bug.title}` : "not found yet"}`}
                    data-current={note?.id === bug.id || undefined}
                    onClick={() => pressSlot(bug.id)}
                  >
                    {caught ? <Star className="pop-in w-3/5" /> : <span aria-hidden="true">{revealed ? i + 1 : "?"}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          <div ref={keys} className="flex flex-wrap gap-3">
            {over ? (
              <Button key="reset" size="sm" variant="outline" onClick={reset}>
                {BUG_HUNT.resetButton}
              </Button>
            ) : (
              <>
                <Button key="hint" size="sm" variant="outline" onClick={hint}>
                  {BUG_HUNT.hintButton}
                </Button>
                <Button key="reveal" size="sm" variant="outline" onClick={reveal}>
                  {BUG_HUNT.revealButton}
                </Button>
              </>
            )}
          </div>
        </div>
        <p role="status" className="sr-only">
          {status}
        </p>

        {over && (
          <div id="hunt-result" className="state-in mt-(--space-head)">
            <h3 className="text-title">{endTitle}</h3>
            <dl className={cx("hunt-figures", revealed && "hunt-figures-two")}>
              {!revealed && <Figure value={`${found.length} of ${BUGS.length}`} label="You" />}
              <Figure value={PROOF.stats[1].without} label={PROOF.withoutLabel} />
              <Figure value={PROOF.stats[1].with} label={PROOF.withLabel} big />
            </dl>
            <div className="grid-page mt-(--space-block)">
              <p className="text-lead lg:col-span-7">{BUG_HUNT.end.body}</p>
              <p className="lg:col-span-5">{BUG_HUNT.end.scope}</p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
              <Button href={BUG_HUNT.end.action.href}>{BUG_HUNT.end.action.label}</Button>
              <Button href={BUG_HUNT.end.secondary.href} variant="outline">
                {BUG_HUNT.end.secondary.label}
              </Button>
            </div>
          </div>
        )}
      </Container>
    </Section>
  );
}

function Finding({ note, end }: { note: Note; end?: string }) {
  if (!note) {
    if (!end) return <p>{BUG_HUNT.instructions}</p>;
    return (
      <div key="end" className="state-in">
        <p className="display text-heading">{end}</p>
        <a href="#hunt-result" className="link mt-2 inline-block py-1">
          {BUG_HUNT.end.jump}
        </a>
      </div>
    );
  }
  const at = ALL.indexOf(note.id);
  if (note.kind === "hint") {
    return (
      <div key={`hint-${note.id}`} className="state-in">
        <p className="display text-heading">{BUG_HUNT.hints[note.id]}</p>
        <p className="mt-2 text-small">Still stuck? Press circle {at + 1} to catch it from here.</p>
      </div>
    );
  }
  const bug = BUGS[at];
  return (
    <div key={bug.id} className="state-in">
      <h3 className="text-heading">{bug.title}</h3>
      <p className="mt-2">{bug.short}</p>
      <a href={`#check-${bug.check}`} className="link mt-2 inline-block py-1 text-small">
        Caught by: {CHECKS.items[bug.check - 1].title}
      </a>
    </div>
  );
}

function Figure({ value, label, big }: { value: string; label: string; big?: boolean }) {
  return (
    <div className="flex flex-col-reverse justify-start gap-2">
      <dt>{label}</dt>
      <dd className={cx("display whitespace-nowrap", big ? "hunt-figure-big" : "text-title")}>{value}</dd>
    </div>
  );
}
