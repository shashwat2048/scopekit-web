"use client";

import { useRef } from "react";
import { ToonStage, type Stage } from "./kit/ToonStage";
import { createHero } from "./stages/hero";

export default function HeroScene({ className }: { className?: string }) {
  const stage = useRef<Stage>(null);
  return (
    <ToonStage
      className={className}
      label="A calico kitten leans over a wall and looks through a violet telescope at small green bugs running along the bricks."
      still="/three/hero.webp"
      create={createHero}
      stageRef={stage}
    />
  );
}
