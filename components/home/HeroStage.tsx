"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { HERO } from "@/content/home";
import { SceneFrame } from "./SceneFrame";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

export function HeroStage({ still }: { still?: string }) {
  // The nav key turns solid once the hero, with its own solid key, is off the screen (site.css).
  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => hero.toggleAttribute("data-left", !entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <SceneFrame still={still} alt={HERO.sceneAlt} className="hero-scene" first>
      <HeroScene />
    </SceneFrame>
  );
}
