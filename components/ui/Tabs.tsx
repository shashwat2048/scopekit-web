"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";

export type TabItem = { id: string; label: string; content: ReactNode };

type TabsProps = {
  /** Names the tab row for screen readers. */
  label: string;
  items: TabItem[];
  defaultId?: string;
  className?: string;
  panelClassName?: string;
};

/** Arrow keys, Home and End move and select. Every panel is in the HTML. */
export function Tabs({ label, items, defaultId, className, panelClassName }: TabsProps) {
  const base = useId();
  const [active, setActive] = useState(defaultId ?? items[0]?.id);
  const tabs = useRef(new Map<string, HTMLButtonElement>());

  function onKeyDown(event: KeyboardEvent) {
    const at = items.findIndex((item) => item.id === active);
    const last = items.length - 1;
    const next = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at === 0 ? last : at - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const { id } = items[next];
    setActive(id);
    const tab = tabs.current.get(id);
    tab?.focus();
    tab?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return (
    <div className={className}>
      <div role="tablist" aria-label={label} className="tabs-list needs-js" onKeyDown={onKeyDown}>
        {items.map((item) => (
          <button
            key={item.id}
            ref={(node) => {
              if (node) tabs.current.set(item.id, node);
              else tabs.current.delete(item.id);
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${item.id}`}
            aria-selected={item.id === active}
            aria-controls={`${base}-panel-${item.id}`}
            tabIndex={item.id === active ? 0 : -1}
            className="key key-outline"
            onClick={() => setActive(item.id)}
          >
            <span className="key-face">{item.label}</span>
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${base}-panel-${item.id}`}
          aria-labelledby={`${base}-tab-${item.id}`}
          hidden={item.id !== active}
          className={cx("mt-6", panelClassName)}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
