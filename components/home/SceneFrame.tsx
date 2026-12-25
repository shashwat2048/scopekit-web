"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/components/ui";

type SceneFrameProps = {
  still?: string;
  alt: string;
  className?: string;
  /** On the first screen: fetch the still at once, ahead of the scripts. */
  first?: boolean;
  children: ReactNode;
};

/**
 * Holds a 3D scene. The scene exists only while the frame is within about half a screen of the
 * viewport, so its code loads late and no more than two canvases are ever alive.
 */
export function SceneFrame({ still, alt, className, first, children }: SceneFrameProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!frame.current) return;
    let timer: ReturnType<typeof setTimeout>;
    // The short wait skips scenes that a jump link only flies past.
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        timer = setTimeout(() => setNear(entry.isIntersecting), 120);
      },
      { rootMargin: "55% 0px" },
    );
    observer.observe(frame.current);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={frame} className={cx("scene", className)}>
      {still && <Image src={still} alt={near ? "" : alt} fill unoptimized preload={first} fetchPriority={first ? "high" : undefined} className="scene-still" />}
      {near && children}
    </div>
  );
}
