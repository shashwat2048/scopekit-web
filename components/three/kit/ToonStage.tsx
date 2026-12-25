"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import type { WebGLRenderer } from "three";
import { readPalette } from "./palette";
import { ToonKit } from "./toon";

export type StageContext = { kit: ToonKit; gl: WebGLRenderer; element: HTMLElement; reduced: boolean; wake: () => void };

/** A scene that runs outside React. React only starts it, sizes it and stops it. */
export interface Stage {
  resize(width: number, height: number): void;
  /** Moves and draws one frame. `dt` is zero-safe and never large. */
  frame(dt: number): void;
  /** With reduced motion the loop sleeps until something is still moving or `wake` is called. */
  busy(): boolean;
  dispose(): void;
}

const never = () => () => {};
let webgl: boolean | undefined;
function hasWebGL() {
  if (webgl === undefined) {
    try {
      // Without a graphics chip the scenes would be drawn on the processor and stall the page. Stills are better.
      const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
      // Some browsers hand out a processor-drawn context without saying so. Its name gives it away.
      const info = gl?.getExtension("WEBGL_debug_renderer_info");
      const renderer = gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
      webgl = !!gl && !/swiftshader|llvmpipe|softpipe|basic render/i.test(renderer);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}
const MOTION = "(prefers-reduced-motion: reduce)";
const watchMotion = (fn: () => void) => {
  const q = matchMedia(MOTION);
  q.addEventListener("change", fn);
  return () => q.removeEventListener("change", fn);
};

/** True while the element is near the screen and the tab is showing. */
function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    let near = false;
    const update = () => setSeen(near && !document.hidden);
    const io = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      update();
    }, { rootMargin: "80px" });
    if (ref.current) io.observe(ref.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref]);
  return seen;
}

type RunnerProps<S extends Stage> = {
  create: (ctx: StageContext) => S;
  stageRef: RefObject<S | null>;
  hostRef: RefObject<HTMLElement | null>;
  reduced: boolean;
  onReady: () => void;
};

function Runner<S extends Stage>({ create, stageRef, hostRef, reduced, onReady }: RunnerProps<S>) {
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (!hostRef.current) return;
    const kit = new ToonKit(readPalette(hostRef.current), Math.min(8, gl.capabilities.getMaxAnisotropy()));
    const made = create({ kit, gl, element: hostRef.current, reduced, wake: () => invalidate() });
    stageRef.current = made;
    const { width, height } = gl.domElement.getBoundingClientRect();
    made.resize(Math.max(1, width), Math.max(1, height));
    invalidate();
    onReady();
    return () => {
      stageRef.current = null;
      made.dispose();
      kit.dispose();
    };
  }, [create, gl, hostRef, invalidate, onReady, reduced, stageRef]);

  useEffect(() => {
    if (size.width && size.height) stageRef.current?.resize(size.width, size.height);
    invalidate();
  }, [size, stageRef, invalidate]);

  useFrame((_, dt) => {
    stageRef.current?.frame(Math.min(dt, 0.05));
    if (reduced && stageRef.current?.busy()) invalidate();
  }, 1);
  return null;
}

type ToonStageProps<S extends Stage> = {
  label: string;
  still: string;
  create: (ctx: StageContext) => S;
  stageRef: RefObject<S | null>;
  className?: string;
  onReady?: () => void;
  children?: React.ReactNode;
};

export function ToonStage<S extends Stage>({ label, still, create, stageRef, className, onReady, children }: ToonStageProps<S>) {
  const hostRef = useRef<HTMLDivElement>(null);
  const supported = useSyncExternalStore(never, hasWebGL, () => undefined);
  const reduced = useSyncExternalStore(watchMotion, () => matchMedia(MOTION).matches, () => false);
  const seen = useOnScreen(hostRef);
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const handleReady = useCallback(() => {
    setReady(true);
    onReady?.();
  }, [onReady]);
  const live = supported && !lost;

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label={label}
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", userSelect: "none", WebkitUserSelect: "none" }}
    >
      {supported !== undefined && !live && (
        <Image src={still} alt="" fill unoptimized style={{ objectFit: "contain" }} />
      )}
      {live && (
        // The page keeps its still on show until this says that the scene has drawn (home.css).
        <div data-scene-ready={ready || undefined} style={{ position: "absolute", inset: 0, opacity: ready ? 1 : 0, transition: "opacity 250ms ease-out" }}>
          <Canvas
            flat
            dpr={[1, 1.75]}
            frameloop={!seen ? "never" : reduced ? "demand" : "always"}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            style={{ touchAction: "auto" }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0);
              gl.domElement.addEventListener("webglcontextlost", () => {
                // Unmounting also loses the context. Only a mounted canvas should fall back.
                if (gl.domElement.isConnected) setLost(true);
              });
            }}
          >
            <Runner create={create} stageRef={stageRef} hostRef={hostRef} reduced={reduced} onReady={handleReady} />
          </Canvas>
        </div>
      )}
      {live && children}
    </div>
  );
}
