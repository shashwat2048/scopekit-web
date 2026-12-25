"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cx } from "@/components/ui";

/** A bar that grows once when 40% of it is in view. Without scripts it is simply full. */
export function Grow({ share, className }: { share: number; className?: string }) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = bar.current;
    if (!node || node.getBoundingClientRect().top < innerHeight) return;
    node.dataset.grow = "wait";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        node.dataset.grow = "go";
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    // The parent keeps its full width while the bar is still at zero.
    observer.observe(node.parentElement ?? node);
    return () => observer.disconnect();
  }, []);

  return <div ref={bar} className={cx("bar-grow", share < 1 && "bar-short", className)} style={{ width: `${share * 100}%` } as CSSProperties} />;
}
