"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { ToonStage } from "./kit/ToonStage";
import { createChecks, type ChecksStageScene } from "./stages/checks";

type ChecksSceneProps = {
  /** 0 to 1 across the pinned section. Six stops, a fifth apart: bug, checks 1 to 4, kitten. */
  progress: RefObject<number>;
  className?: string;
};

export default function ChecksScene({ progress, className }: ChecksSceneProps) {
  const stage = useRef<ChecksStageScene>(null);
  const onReady = useCallback(() => stage.current?.follow(progress), [progress]);
  useEffect(onReady, [onReady]);
  return (
    <ToonStage
      className={className}
      label="A swarm of dots gathers into a picture for each check."
      still="/three/checks-0.webp"
      create={createChecks}
      stageRef={stage}
      onReady={onReady}
    />
  );
}
