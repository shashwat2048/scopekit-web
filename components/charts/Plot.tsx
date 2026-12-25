"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

type Tip = { value: string; note?: string };

/**
 * Wraps a chart drawn on the server. It plays the bars once when 40% is in view, and shows
 * `data-tip` and `data-note` of the mark under the mouse. Without scripts the chart is complete.
 */
export function Plot({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  useEffect(() => {
    const plot = root.current;
    if (!plot || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Bars shrink only just before the chart scrolls in. Anywhere else it stays complete, so a jump
    // down the page, a printout or a full page capture never shows empty bars.
    const observer = new IntersectionObserver(
      ([{ isIntersecting, boundingClientRect: { top, bottom, height } }]) => {
        const visible = Math.min(bottom, innerHeight) - Math.max(top, 0);
        // A chart taller than the screen may never show 40% of itself, so 40% of the screen counts too.
        if (visible >= Math.min(height, innerHeight) * 0.4) {
          if (plot.dataset.bars) plot.dataset.bars = "play";
          observer.disconnect();
        } else if (!isIntersecting) {
          delete plot.dataset.bars;
        } else if (visible <= 24) {
          plot.dataset.bars = "wait";
        }
      },
      { rootMargin: "0px 0px 25% 0px", threshold: Array.from({ length: 41 }, (_, step) => step / 40) },
    );
    observer.observe(plot);
    return () => {
      observer.disconnect();
      delete plot.dataset.bars;
    };
  }, []);

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    const mark = (event.target as Element).closest<HTMLElement | SVGElement>("[data-tip]");
    const value = mark?.dataset.tip;
    if (!value) return setTip(null);
    const note = mark.dataset.note;
    setTip((now) => (now?.value === value && now.note === note ? now : { value, note }));
    if (box.current) {
      const x = Math.min(event.clientX + 16, innerWidth - 272);
      const y = event.clientY > innerHeight - 120 ? event.clientY - 90 : event.clientY + 18;
      box.current.style.transform = `translate(${x}px, ${y}px)`;
    }
  }

  return (
    <div ref={root} className={className} onPointerMove={onPointerMove} onPointerLeave={() => setTip(null)}>
      {children}
      {/* Extra for the mouse. Every value here is also in the text or the table. */}
      <div ref={box} className="chart-tip" style={{ visibility: tip ? "visible" : "hidden" }} aria-hidden="true">
        <strong className="block">{tip?.value}</strong>
        {tip?.note}
      </div>
    </div>
  );
}
