"use client";

import dynamic from "next/dynamic";
import { SceneFrame } from "./SceneFrame";

const PlaneScene = dynamic(() => import("@/components/three/PlaneScene"), { ssr: false });

export function PlaneStage({ still }: { still?: string }) {
  return (
    <SceneFrame still={still} alt="A black cat in an orange scarf flying a paper plane." className="teaser-plane">
      <PlaneScene />
    </SceneFrame>
  );
}
