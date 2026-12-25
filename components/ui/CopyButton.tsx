"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "./Button";

type State = "idle" | "done" | "failed";

type CopyButtonProps = {
  text: string;
  label?: string;
  variant?: "solid" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function CopyButton({ text, label = "Copy", variant = "solid", size = "md", className }: CopyButtonProps) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
    timer.current = setTimeout(() => setState("idle"), 2400);
  }

  // All three labels share one grid cell, so the button never changes width.
  const labels: Record<State, string> = { idle: label, done: "Copied", failed: "Select it by hand" };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={copy}
        aria-label={label}
        data-state={state === "idle" ? undefined : state}
      >
        <span className="grid">
          {(Object.keys(labels) as State[]).map((key) => (
            <span key={key} aria-hidden="true" className="col-start-1 row-start-1" style={{ visibility: key === state ? "visible" : "hidden" }}>
              {labels[key]}
            </span>
          ))}
        </span>
      </Button>
      <span role="status" className="sr-only">
        {state === "done" ? "Copied" : state === "failed" ? "Copying failed. Select the text and copy it by hand." : ""}
      </span>
    </>
  );
}
