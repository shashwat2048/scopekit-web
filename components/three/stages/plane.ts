import { PerspectiveCamera, Scene } from "three";
import { Flyer } from "../cast/flyer";
import { clamp, damp, Spring } from "../kit/shapes";
import type { Stage, StageContext } from "../kit/ToonStage";

/** Half the space it needs, with the bob, the bank, the scarf and the speed lines included. */
const HALF = { w: 3.18, h: 3.02 };

export interface PlaneStage extends Stage {
  /** 0 to 1 along the route, or undefined to hover in the middle. */
  travel(progress: number | undefined): void;
}

export function createPlane({ kit, gl, reduced, wake }: StageContext): PlaneStage {
  const scene = new Scene();
  const camera = new PerspectiveCamera(22, 1, 1, 80);
  scene.add(kit.light(-0.5, 1, 1));
  const flyer = new Flyer(kit);
  scene.add(flyer.root);

  let free = { x: 0, y: 0 };
  let progress: number | undefined;
  let time = 0.9;
  let blink = 3;
  const at = new Spring(0.5, 26, 9.5);
  const bank = new Spring(0, 60, 8);

  /** Climbs across a tall frame, swoops across a wide one. */
  const route = (p: number) => {
    const tall = free.y > free.x ? 1 : 0;
    return {
      x: free.x * (p * 2 - 1),
      y: free.y * (tall ? (p * 2 - 1) * 0.9 : Math.sin(p * Math.PI * 2) * 0.7),
    };
  };

  return {
    travel(next) {
      if (progress === undefined && next !== undefined) at.snap(clamp(next, 0, 1));
      progress = next;
      wake();
    },
    resize(width, height) {
      const aspect = width / height;
      const half = Math.tan((camera.fov * Math.PI) / 360);
      const distance = Math.max(HALF.h / half, HALF.w / half / aspect) + 0.6;
      camera.aspect = aspect;
      camera.position.set(0, 0, distance);
      camera.updateProjectionMatrix();
      const seenY = distance * half;
      free = { x: Math.max(0, seenY * aspect - HALF.w), y: Math.max(0, seenY - HALF.h) };
      const scale = Math.min(width, height);
      kit.measure(camera, height, clamp(scale / 150, 1.4, 4.6), clamp(scale / 85, 2.4, 8));
    },
    frame(dt) {
      if (!reduced) time += dt;
      const goal = clamp(progress ?? 0.5, 0, 1);
      const before = at.value;
      if (reduced) at.snap(goal);
      else at.to(goal, dt);
      const speed = dt > 0 && !reduced ? (at.value - before) / dt : 0;
      const p = at.value;
      const here = route(p), ahead = route(p + 0.01);
      const slope = free.x > 0.2 ? Math.atan2(ahead.y - here.y, ahead.x - here.x) : 0;
      // Banks into the climb, and leans harder when it is moved quickly.
      const lean = clamp(slope * 0.42 + speed * 0.5, -0.42, 0.42);
      if (reduced) bank.snap(slope * 0.3);
      else bank.to(lean, dt);
      const r = flyer.root;
      const calm = reduced ? 0 : 1;
      r.position.set(here.x, here.y + Math.sin(time * 1.7) * 0.075 * calm, 0);
      r.rotation.set(
        Math.sin(time * 1.25) * 0.07 * calm - bank.value * 0.35,
        Math.sin(time * 0.9) * 0.1 * calm + bank.value * 0.5,
        Math.sin(time * 1.7 - 0.8) * 0.035 * calm + bank.value * 0.7,
      );
      blink -= dt;
      if (blink < 0) blink = 2.6 + Math.random() * 3;
      flyer.pose(time, damp(1, 1 + clamp(Math.abs(speed) * 2, 0, 1.2), 9, 1), Math.sin(time * 0.6), !reduced && blink < 0.13);
      gl.render(scene, camera);
    },
    busy: () => false,
    dispose: () => scene.clear(),
  };
}
