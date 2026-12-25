"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui";
import styles from "./story.module.css";

const PlaneScene = dynamic(() => import("@/components/three/PlaneScene"), { ssr: false });

const START = 0.4;

/** The plane climbs through its box while the box scrolls off the top of the screen. */
export function Flight({ still, className }: { still?: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(START);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    let frame = 0;

    const read = () => {
      frame = 0;
      const bottom = node.getBoundingClientRect().bottom + scrollY;
      const done = Math.min(1, Math.max(0, scrollY / bottom));
      // Steps of a hundredth: the scene has its own spring, so more would only cost renders.
      setProgress(Math.round((START + (1 - START) * done) * 100) / 100);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        addEventListener("scroll", onScroll, { passive: true });
        onScroll();
      } else {
        removeEventListener("scroll", onScroll);
      }
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={box} className={cx("pointer-events-none", styles.flight, className)}>
      {/* The scene names itself for screen readers, so its still stays silent. */}
      {still && <Image src={still} alt="" fill unoptimized loading="eager" className={styles.still} />}
      <PlaneScene progress={progress} />
    </div>
  );
}
