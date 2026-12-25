"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { TOOLS } from "@/content/home";

const { items } = TOOLS;

/** The commands as a vertical tab list, a sideways row on a phone. */
export function ToolTabs() {
  const base = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent) {
    const last = items.length - 1;
    const after = active === last ? 0 : active + 1;
    const before = active === 0 ? last : active - 1;
    const next = { ArrowDown: after, ArrowRight: after, ArrowUp: before, ArrowLeft: before, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="tools panel on-cream">
      <div role="tablist" aria-label="ScopeKit commands" className="tools-list needs-js" onKeyDown={onKeyDown}>
        {items.map((tool, i) => (
          <button
            key={tool.name}
            ref={(node) => {
              tabs.current[i] = node;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${i}`}
            aria-controls={`${base}-panel-${i}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            className="tools-tab display text-shout"
            onClick={() => setActive(i)}
          >
            {tool.name}
          </button>
        ))}
      </div>
      <div className="tools-panels">
        {items.map((tool, i) => (
          <div
            key={tool.name}
            role="tabpanel"
            id={`${base}-panel-${i}`}
            aria-labelledby={`${base}-tab-${i}`}
            hidden={i !== active}
            className="tools-panel"
          >
            <p className="max-w-none text-lead font-bold">{tool.use}</p>
            <pre tabIndex={0} role="region" aria-label={`${tool.name}: command and output`} className="tools-output">
              <span className="font-mono">$ {TOOLS.prefix} {tool.command}</span>
              {"\n\n"}
              <samp>{tool.output}</samp>
            </pre>
            <p className="max-w-none text-small text-fg-muted">
              {TOOLS.sampleLabel}
              {tool.trimmed && `. ${TOOLS.trimmedLabel}`}.
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
