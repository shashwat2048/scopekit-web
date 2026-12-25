"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Container } from "@/components/ui";
import type { Short } from "@/lib/shorts";
import { ShortCard } from "./ShortCard";
import styles from "./shorts.module.css";

type ShelfProps = {
  shorts: Short[];
  headingId: string;
  title: string;
  intro: string;
  channel: { label: string; href: string };
};

/** How far the shelf must move to put this item on the container line. */
function distance(shelf: HTMLElement, item: Element) {
  // Padding, not scroll padding: the latter is reported as an unresolved max().
  const inset = parseFloat(getComputedStyle(shelf).paddingLeft) || 0;
  return item.getBoundingClientRect().left - shelf.getBoundingClientRect().left - inset;
}

function slide(shelf: HTMLElement, left: number) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  shelf.scrollTo({ left, behavior: calm ? "instant" : "smooth" });
}

export function Shelf({ shorts, headingId, title, intro, channel }: ShelfProps) {
  const list = useRef<HTMLUListElement>(null);
  const goal = useRef<{ left: number; until: number }>({ left: 0, until: 0 });
  const [playing, setPlaying] = useState<string>();
  const [ends, setEnds] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const shelf = list.current;
    if (!shelf) return;
    const start = shelf.scrollLeft <= 2;
    const end = shelf.scrollLeft + shelf.clientWidth >= shelf.scrollWidth - 2;
    setEnds((now) => (now.start === start && now.end === end ? now : { start, end }));
  }, []);

  useEffect(() => {
    const shelf = list.current;
    if (!shelf) return;
    const observer = new ResizeObserver(measure);
    observer.observe(shelf);
    return () => observer.disconnect();
  }, [measure, shorts.length]);

  // The pressed poster grows to full size, so bring all of it onto the screen.
  useEffect(() => {
    const shelf = list.current;
    const item = playing && shelf?.querySelector(`[data-short="${playing}"]`);
    if (!shelf || !item) return;
    const box = item.getBoundingClientRect();
    const view = shelf.getBoundingClientRect();
    if (box.left < view.left || box.right > view.right) slide(shelf, shelf.scrollLeft + distance(shelf, item));
  }, [playing]);

  function step(direction: 1 | -1) {
    const shelf = list.current;
    if (!shelf) return;
    // A second press during the slide counts from where the first one is going.
    const now = performance.now();
    const from = now < goal.current.until ? goal.current.left : shelf.scrollLeft;
    const stops = Array.from(shelf.children, (item) => shelf.scrollLeft + distance(shelf, item));
    const next = direction === 1 ? stops.find((stop) => stop > from + 4) : stops.findLast((stop) => stop < from - 4);
    if (next === undefined) return;
    const left = Math.max(0, Math.min(next, shelf.scrollWidth - shelf.clientWidth));
    goal.current = { left, until: now + 500 };
    slide(shelf, left);
  }

  return (
    <>
      <Container className="grid-page items-end">
        <h2 id={headingId} className="lg:col-span-6">
          {title}
        </h2>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="text-lead">{intro}</p>
          <div className="mt-4 flex items-center justify-between gap-6">
            <a className="link py-2" href={channel.href}>
              {channel.label}
            </a>
            {shorts.length > 1 && !(ends.start && ends.end) && (
              <div className="needs-js hidden shrink-0 gap-3 md:flex">
                <Button variant="outline" size="sm" aria-disabled={ends.start || undefined} onClick={() => step(-1)}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" aria-disabled={ends.end || undefined} onClick={() => step(1)}>
                  Next
                </Button>
              </div>
            )}
          </div>
        </div>
      </Container>
      <ul ref={list} className={`shelf ${styles.shelf}`} aria-labelledby={headingId} onScroll={measure}>
        {shorts.map((short, index) => (
          <ShortCard
            key={short.id}
            short={short}
            large={playing ? short.id === playing : index === 0}
            playing={short.id === playing}
            onPlay={setPlaying}
          />
        ))}
      </ul>
    </>
  );
}
