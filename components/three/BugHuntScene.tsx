"use client";

import { useCallback, useEffect, useRef } from "react";
import { ToonStage } from "./kit/ToonStage";
import { createHunt, type HuntStage } from "./stages/hunt";

export type BugHuntSceneProps = {
  /** Ids from BUGS that have been caught. This list is the truth: add an id from anywhere and that bug pops. */
  found: string[];
  /** Every bug comes out of hiding and stays, without being caught. Off again, and they hide. */
  revealed?: boolean;
  /** Called when a visitor selects a bug, caught or revealed. Add the id to `found` if it counts. */
  onFind: (id: string) => void;
  className?: string;
};

export default function BugHuntScene({ found, revealed = false, onFind, className }: BugHuntSceneProps) {
  const stage = useRef<HuntStage>(null);
  const handle = useRef<HTMLDivElement>(null);
  const latest = useRef({ found, revealed, onFind });
  useEffect(() => {
    latest.current = { found, revealed, onFind };
    if (!stage.current) return;
    stage.current.onFind = onFind;
    stage.current.sync(found);
    stage.current.reveal(revealed);
  }, [found, revealed, onFind]);
  const onReady = useCallback(() => {
    if (!stage.current) return;
    stage.current.attach(handle.current);
    stage.current.onFind = latest.current.onFind;
    stage.current.sync(latest.current.found);
    stage.current.reveal(latest.current.revealed);
  }, []);
  return (
    <ToonStage
      className={className}
      label="A toy town where accounts are piggy banks and points are gold coins. Move the round telescope lens over it to find five hidden bugs."
      still="/three/hunt.webp"
      create={createHunt}
      stageRef={stage}
      onReady={onReady}
    >
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        <div ref={handle} style={{ position: "absolute", left: 0, top: 0, borderRadius: "50%", touchAction: "none", pointerEvents: "auto" }} />
      </div>
    </ToonStage>
  );
}
