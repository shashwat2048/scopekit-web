"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { cx, Section } from "@/components/ui";
import { CHECKS, SECTION_IDS } from "@/content/home";
import { SceneFrame } from "./SceneFrame";

const ChecksScene = dynamic(() => import("@/components/three/ChecksScene"), { ssr: false });

/** Six stops: the bug, the four checks, the kitten. */
const STOPS = [
  { id: "checks-start", name: CHECKS.title },
  ...CHECKS.items.map((check) => ({ id: `check-${check.number}`, name: check.title })),
  { id: "checks-end", name: "After the four checks" },
];
const LAST = STOPS.length - 1;
const at = (n: number) => ({ "--n": n }) as CSSProperties;

let webgl: boolean | undefined;
function canDraw() {
  if (webgl === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    webgl = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
}
const never = () => () => {};

/**
 * Pinned while the visitor scrolls past, with native scrolling only. home.css holds both layouts:
 * stacked rows are the default, and the pinned one applies when motion, scripts and height allow it.
 */
export function ChecksStage({ stills }: { stills: (string | undefined)[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);
  const draws = useSyncExternalStore(never, canDraw, () => true);

  useEffect(() => {
    const pinned = stage.current;
    const track = pinned?.parentElement;
    if (!pinned || !track) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const travel = track.offsetHeight - pinned.offsetHeight;
      const p = travel > 0 ? Math.min(1, Math.max(0, -track.getBoundingClientRect().top / travel)) : 0;
      progress.current = p;
      setActive(Math.round(p * LAST));
    };
    const queue = () => {
      frame ||= requestAnimationFrame(read);
    };
    const observer = new IntersectionObserver(([entry]) => {
      removeEventListener("scroll", queue);
      if (entry.isIntersecting) addEventListener("scroll", queue, { passive: true });
      queue();
    });
    observer.observe(track);
    addEventListener("resize", queue);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  return (
    <Section id={SECTION_IDS.checks} ground="ink" edge="lens" className={cx("checks", !draws && "checks-flat")}>
      {STOPS.map((stop, n) => (
        <span key={stop.id} id={stop.id} className="checks-anchor" style={at(n)} />
      ))}
      <div ref={stage} className="checks-stage">
        <SceneFrame alt="" className="checks-scene">
          <ChecksScene progress={progress} />
        </SceneFrame>
        <ol role="list" className="checks-list">
          <Stop n={0} active={active} still={stills[0]}>
            <h2 className="checks-title">{CHECKS.title}</h2>
            <div className="checks-body">
              <p>{CHECKS.intro}</p>
            </div>
          </Stop>
          {CHECKS.items.map((check) => (
            <Stop key={check.number} n={check.number} active={active} still={stills[check.number]}>
              <h3 className="checks-title">{check.title}</h3>
              <div className="checks-body">
                <p>{check.body}</p>
                <p className="checks-example">{check.example}</p>
              </div>
            </Stop>
          ))}
          <Stop n={LAST} active={active} still={stills[LAST]}>
            <p className="checks-title checks-after display">{CHECKS.after}</p>
          </Stop>
        </ol>
        <nav aria-label="The four checks" className="checks-dots">
          {STOPS.map((stop, n) => (
            <a key={stop.id} href={`#${stop.id}`} aria-label={stop.name} aria-current={n === active ? "step" : undefined} />
          ))}
        </nav>
      </div>
    </Section>
  );
}

type StopProps = { n: number; active: number; still?: string; children: React.ReactNode };

function Stop({ n, active, still, children }: StopProps) {
  return (
    <li className="checks-stop" data-active={n === active || undefined} style={at(n)}>
      {still && (
        <div className="checks-still">
          <Image src={still} alt="" fill unoptimized />
        </div>
      )}
      <div className="checks-text">{children}</div>
    </li>
  );
}
