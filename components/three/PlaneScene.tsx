"use client";

import { useCallback, useEffect, useRef } from "react";
import { ToonStage } from "./kit/ToonStage";
import { createPlane, type PlaneStage } from "./stages/plane";

/** `progress` moves the plane from the left edge (0) to the right edge (1). Leave it out to hover. */
export default function PlaneScene({ progress, className }: { progress?: number; className?: string }) {
  const stage = useRef<PlaneStage>(null);
  const latest = useRef(progress);
  useEffect(() => {
    latest.current = progress;
    stage.current?.travel(progress);
  }, [progress]);
  const onReady = useCallback(() => stage.current?.travel(latest.current), []);
  return (
    <ToonStage
      className={className}
      label="A winking black cat in an orange scarf rides a cream paper plane."
      still="/three/plane.webp"
      create={createPlane}
      stageRef={stage}
      onReady={onReady}
    />
  );
}
