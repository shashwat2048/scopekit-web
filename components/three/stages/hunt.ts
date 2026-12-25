import { Group, HalfFloatType, Mesh, OrthographicCamera, PlaneGeometry, Quaternion, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget } from "three";
import { bugFactory } from "../cast/bug";
import { HIDEOUT, SPOTS, Town } from "../cast/town";
import { Burst } from "../kit/burst";
import { probe } from "../kit/probe";
import { clamp, damp, smooth, Spring } from "../kit/shapes";
import type { Stage, StageContext } from "../kit/ToonStage";

/** How much bigger things are inside the lens. */
const ZOOM = 1.6;
const BUG = 0.86;
/** How much bigger a bug stands once it is out in the open. */
const OPEN = 1.4;
const HALF = { w: 7.25, up: 4.9, down: 5.05 };

export interface HuntStage extends Stage {
  /** The parent's list is the truth. Anything new on it pops, however it was found. */
  sync(found: readonly string[]): void;
  /** Brings every bug out where anyone can see it, or sends them back into hiding. Nothing pops. */
  reveal(on: boolean): void;
  onFind: (id: string) => void;
  /** Hands over the invisible touch handle that sits on the lens. */
  attach(handle: HTMLElement | null): void;
}

const LENS_FRAGMENT = /* glsl */ `
uniform sampler2D uView;
uniform vec3 uInk; uniform vec3 uGold; uniform vec3 uViolet; uniform vec3 uCream;
uniform float uRadius; uniform float uLine;
varying vec2 vUv;
// d is the distance inwards from the outer edge, in pixels.
float band(float d, float from) { return smoothstep(from - 0.6, from + 0.6, d); }
void main() {
  vec2 p = (vUv - 0.5) * 2.0 * (uRadius + 8.0);
  float d = uRadius - length(p);
  float l = uLine;
  float g = uRadius * 0.075;
  float v = uRadius * 0.05;
  vec3 c = uCream;
  c = mix(c, uInk, band(d, 0.0));
  // The lit half of each ring is brighter. Two flat tones, like everything else here.
  float lit = smoothstep(-1.0, 1.0, dot(normalize(p), normalize(vec2(-0.6, 1.0))) * uRadius + uRadius * 0.25);
  c = mix(c, uGold * mix(vec3(0.72, 0.46, 0.24), vec3(1.0), lit), band(d, l));
  c = mix(c, uInk, band(d, l + g));
  c = mix(c, uViolet * mix(vec3(0.5, 0.42, 0.62), vec3(1.0), lit), band(d, l * 2.0 + g));
  c = mix(c, uInk, band(d, l * 2.0 + g + v));
  float glass = l * 3.0 + g + v;
  float r = uRadius - glass;
  vec3 view = texture2D(uView, p / (2.0 * r) + 0.5).rgb;
  // A crescent of glare, top left.
  float glare = smoothstep(1.0, -1.0, abs(length(p) - r * 0.84) - r * 0.035);
  float a = atan(p.y, p.x);
  glare *= smoothstep(0.02, 0.0, abs(a - 2.3) - 0.36) + smoothstep(0.02, 0.0, abs(a - 1.72) - 0.06);
  view = mix(view, uCream, glare * 0.85);
  c = mix(c, view, band(d, glass));
  float alpha = band(d, -l * 1.35);
  gl_FragColor = vec4(c, alpha);
  #include <colorspace_fragment>
}`;

export function createHunt({ kit, gl, element, reduced, wake }: StageContext): HuntStage {
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 60);
  const p = kit.palette;
  scene.add(kit.light(-0.12, 1, 0.72));
  const town = new Town(kit);
  scene.add(town.root);

  // Five bugs, seen only through the lens
  const den = new Group();
  den.visible = false;
  scene.add(den);
  const spawn = bugFactory(kit, { rim: false, keepsColor: true });
  const bugs = SPOTS.map((id, i) => {
    const bug = spawn();
    const holder = new Group();
    holder.add(bug.root);
    holder.position.set(...HIDEOUT[id].at);
    const [x, y, z] = HIDEOUT[id].turn;
    holder.rotation.set(x, y, z);
    den.add(holder);
    return { id, bug, holder, here: 1, out: new Spring(0, 190, 17), wait: 0, fear: 0, stride: i, screen: new Vector2(), base: new Vector3(...HIDEOUT[id].at) };
  });

  // Lens overlay, drawn in CSS pixels
  const target = new WebGLRenderTarget(16, 16, { type: HalfFloatType, samples: 4 });
  const overlay = new Scene();
  const flat = new OrthographicCamera(0, 1, 0, -1, -1, 1);
  const lensMaterial = kit.keep(new ShaderMaterial({
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: LENS_FRAGMENT,
    uniforms: {
      uView: { value: target.texture }, uInk: { value: p.ink }, uGold: { value: p.gold }, uViolet: { value: p.violet }, uCream: { value: p.cream },
      uRadius: { value: 80 }, uLine: { value: 3 },
    },
    transparent: true, depthTest: false, depthWrite: false,
  }));
  const disc = new Mesh(kit.keep(new PlaneGeometry(1, 1)), lensMaterial);
  disc.frustumCulled = false;
  overlay.add(disc);
  const night = p.violet.clone().multiplyScalar(0.09);

  const size = { w: 1, h: 1, r: 80 };
  const lens = { x: new Spring(0, 220, 26), y: new Spring(0, 220, 26) };
  const aim = new Vector2();
  let placed = false;
  let used = false;
  let handle: HTMLElement | null = null;

  const fixed = new Set<string>();
  const asked = new Map<string, number>();
  const none = new Set<string>();
  let open = false;
  let first = true;
  let time = 0.95;
  let joy = 0;
  let confetti = 0;
  let confettiWait = 0;
  // Bits fly in the plane that faces the camera.
  const burst = new Burst(kit, 1, 5, new Quaternion(), 60);
  scene.add(burst.root);

  const v = new Vector3();
  const toScreen = (at: Vector3, out: Vector2) => {
    v.copy(at).project(camera);
    return out.set(((v.x + 1) / 2) * size.w, ((1 - v.y) / 2) * size.h);
  };
  const stand = (b: (typeof bugs)[number], scale: number) => {
    b.holder.visible = scale > 0.02;
    b.holder.scale.setScalar(BUG * Math.max(0.001, scale));
  };
  const glass = () => size.r * 0.83;
  /** Where a bug appears on screen once the lens has enlarged it. */
  const seenAt = (b: (typeof bugs)[number], out: Vector2) =>
    out.set(lens.x.value + (b.screen.x - lens.x.value) * ZOOM, lens.y.value + (b.screen.y - lens.y.value) * ZOOM);

  const local = (e: { clientX: number; clientY: number }) => {
    const r = element.getBoundingClientRect();
    return new Vector2(e.clientX - r.left, e.clientY - r.top);
  };
  const moveTo = (x: number, y: number) => {
    aim.set(clamp(x, 0, size.w), clamp(y, 0, size.h));
    used = true;
    wake();
  };

  const stage: HuntStage = {
    onFind: () => {},
    sync(found) {
      const next = new Set(found);
      for (const b of bugs) {
        const now = next.has(b.id), was = fixed.has(b.id);
        if (now && !was) {
          fixed.add(b.id);
          if (first) b.here = 0;
          else {
            burst.fire(v.copy(b.base).add(new Vector3(0.6, 0.7, 0.6)), 9, 4.2, 1.6, 0.6);
            // Found from the keyboard: the lens goes to look.
            if (!asked.has(b.id)) {
              toScreen(b.base, b.screen);
              moveTo(b.screen.x, b.screen.y);
            }
          }
          asked.delete(b.id);
        } else if (!now && was) {
          fixed.delete(b.id);
        }
      }
      if (!first && !reduced && SPOTS.every((id) => fixed.has(id)) && confetti <= 0) confetti = 3.4;
      if (!SPOTS.every((id) => fixed.has(id))) confetti = 0;
      first = false;
      wake();
    },
    reveal(on) {
      if (on === open) return;
      open = on;
      bugs.forEach((b, i) => {
        b.wait = on && !reduced ? i * 0.09 : 0;
      });
      // The lens steps out of the way, then comes back to where the hunt began.
      if (on) aim.set(size.w - size.r * 1.15, size.h - size.r * (size.w < 600 ? 0.35 : 1.1));
      else aim.set(bugs[3].screen.x - size.r * 0.3, bugs[3].screen.y - size.r * 0.1);
      used = true;
      wake();
    },
    attach(next) {
      handle?.removeEventListener("pointerdown", onGrab);
      handle = next;
      handle?.addEventListener("pointerdown", onGrab);
    },
    resize(width, height) {
      const fx = width ? lens.x.value / size.w : 0, fy = height ? lens.y.value / size.h : 0;
      size.w = width;
      size.h = height;
      // A finger covers more than a cursor, so a phone gets a smaller lens and a bigger catch.
      size.r = width < 600 ? 52 : clamp(Math.min(width, height) * 0.18, 54, 124);
      const unit = Math.max((HALF.w * 2) / width, (HALF.up + HALF.down) / height);
      // On wide screens the town stands a little to the right, clear of the card in the corner.
      const aside = width > 760 ? unit * width * 0.055 : 0;
      camera.left = (-unit * width) / 2 - aside;
      camera.right = (unit * width) / 2 - aside;
      const mid = (HALF.up - HALF.down) / 2;
      camera.top = mid + (unit * height) / 2;
      camera.bottom = mid - (unit * height) / 2;
      camera.position.set(14, 14.9, 14);
      camera.lookAt(0, 0, 0);
      camera.near = 8;
      camera.far = 40;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      burst.turn(camera.quaternion);
      flat.right = width;
      flat.bottom = -height;
      flat.updateProjectionMatrix();
      const px = Math.max(16, Math.ceil(glass() * 2 * gl.getPixelRatio()));
      target.setSize(px, px);
      const line = clamp(Math.min(width / 1.45, height) / 260, 1.1, 2.7);
      kit.measure(camera, height, line, line * 1.9);
      for (const b of bugs) toScreen(b.base, b.screen);
      if (!placed) {
        // It starts beside the send button with that bug in view, which shows the trick.
        const start = bugs[3].screen;
        aim.set(start.x - size.r * 0.3, start.y - size.r * 0.1);
        lens.x.snap(aim.x);
        lens.y.snap(aim.y);
        placed = true;
      } else {
        aim.set(fx * width, fy * height);
        lens.x.snap(aim.x);
        lens.y.snap(aim.y);
      }
    },
    frame(dt) {
      if (!reduced) time += dt;
      if (confetti > 0) {
        confetti -= dt;
        confettiWait -= dt;
        if (confettiWait <= 0) {
          confettiWait = 0.24;
          const s = HIDEOUT[SPOTS[Math.floor(Math.random() * 5)]].star;
          burst.fire(v.set(s[0], s[1] + 0.6, s[2]), 6, 3.8, 3, 0.6);
        }
      }
      joy = damp(joy, confetti > 0 ? 1 : 0, 4, dt);
      town.pose(time, dt, open ? none : fixed, open ? 0 : joy, reduced);
      for (const [id, left] of asked) {
        if (left - dt <= 0) asked.delete(id);
        else asked.set(id, left - dt);
      }

      // Until someone takes over, the lens drifts on its own.
      const all = fixed.size === SPOTS.length;
      if (!used && !reduced && !all) {
        const start = bugs[3].screen;
        aim.set(
          start.x - size.r * 0.1 + Math.sin(time * 0.55) * size.r * 0.3,
          start.y - size.r * 0.1 + Math.sin(time * 0.83 + 1) * size.r * 0.2,
        );
      }
      if (reduced) {
        lens.x.snap(aim.x);
        lens.y.snap(aim.y);
      } else {
        lens.x.to(aim.x, dt);
        lens.y.to(aim.y, dt);
      }

      for (const b of bugs) {
        const caught = fixed.has(b.id);
        b.here = reduced ? (caught ? 0 : 1) : damp(b.here, caught ? 0 : 1, caught ? 16 : 5, dt);
        b.wait = Math.max(0, b.wait - dt);
        const out = open && b.wait === 0 ? 1 : 0;
        if (reduced) b.out.snap(out);
        else b.out.to(out, dt);
        const d = b.screen.distanceTo(aim) * ZOOM;
        const near = d < glass();
        b.fear = reduced ? 0 : damp(b.fear, near ? smooth(glass(), glass() * 0.4, d) : 0, 7, dt);
        b.stride += reduced ? 0 : dt * (1.6 + b.fear * 9);
        b.bug.pose({ stride: b.stride, fear: b.fear, blink: !reduced && b.fear < 0.3 && (time + b.stride * 0.1) % 3.1 < 0.11 });
      }
      burst.update(dt, 1);

      gl.setRenderTarget(null);
      gl.autoClear = true;
      den.visible = bugs.some((b) => b.out.value > 0.02);
      for (const b of bugs) stand(b, b.out.value * OPEN);
      gl.render(scene, camera);

      // The same town again, closer, in the telescope's own colours, with the bugs switched on.
      const r = glass();
      const half = r / ZOOM;
      den.visible = true;
      for (const b of bugs) stand(b, Math.max(b.here, b.out.value * OPEN));
      kit.duo = true;
      camera.setViewOffset(size.w, size.h, lens.x.value - half, lens.y.value - half, half * 2, half * 2);
      gl.setRenderTarget(target);
      gl.setClearColor(night, 1);
      gl.render(scene, camera);
      gl.setClearColor(0x000000, 0);
      gl.setRenderTarget(null);
      camera.clearViewOffset();
      kit.duo = false;
      den.visible = false;

      const u = lensMaterial.uniforms;
      u.uRadius.value = size.r;
      u.uLine.value = clamp(size.r / 30, 2, 4.2);
      disc.scale.set((size.r + 8) * 2, (size.r + 8) * 2, 1);
      disc.position.set(lens.x.value, -lens.y.value, 0);
      gl.autoClear = false;
      gl.render(overlay, flat);
      gl.autoClear = true;

      if (handle) {
        handle.style.width = handle.style.height = `${size.r * 2}px`;
        handle.style.transform = `translate(${lens.x.value - size.r}px, ${lens.y.value - size.r}px)`;
      }
      probe(() => {
        const box = element.getBoundingClientRect();
        return {
          dt,
          bugs: bugs.map((b) => ({ x: b.base.x + b.base.y * 0.01, y: b.base.z, a: b.holder.rotation.y, on: b.here > 0.02, s: b.here, out: b.out.value })),
          scope: [lens.x.value / size.w, lens.y.value / size.h],
          head: [0, 0],
          scopeLow: 0,
          screen: bugs.map((b) => [box.left + b.screen.x, box.top + b.screen.y]),
        };
      });
    },
    busy: () =>
      burst.busy || confetti > 0 || bugs.some((b) => (b.here > 0.02 && b.here < 0.98) || b.wait > 0 || Math.abs(b.out.value - (open ? 1 : 0)) > 0.01),
    dispose() {
      stage.attach(null);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerdown", onDown);
      element.removeEventListener("click", onTap);
      clearTimeout(pounce);
      element.style.cursor = "";
      target.dispose();
      scene.clear();
      overlay.clear();
    },
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const at = local(e);
    moveTo(at.x, at.y);
  };

  /** A tap takes the bug nearest to it, as long as the lens is showing that bug. */
  const onTap = (e: MouseEvent) => {
    if (dragged) {
      dragged = false;
      return;
    }
    const at = local(e);
    if (open) {
      // Out in the open there is nothing to catch. A tap on a bug asks what it is.
      let pick: (typeof bugs)[number] | undefined;
      let close = Math.max(40, size.r * 0.5);
      for (const b of bugs) {
        const d = b.screen.distanceTo(at);
        if (d < close) [pick, close] = [b, d];
      }
      if (pick) stage.onFind(pick.id);
      return;
    }
    const seen = new Vector2();
    const inLens = Math.hypot(at.x - lens.x.value, at.y - lens.y.value) < size.r * 1.15;
    let best: (typeof bugs)[number] | undefined;
    let near = Math.max(46, size.r * 0.62);
    for (const b of bugs) {
      if (fixed.has(b.id) || asked.has(b.id)) continue;
      seenAt(b, seen);
      if (Math.hypot(seen.x - lens.x.value, seen.y - lens.y.value) > glass() * 1.05) continue;
      const d = Math.min(seen.distanceTo(at), b.screen.distanceTo(at));
      if (d < near) [best, near] = [b, d];
    }
    const take = (b: (typeof bugs)[number]) => {
      used = true;
      asked.set(b.id, 2);
      stage.onFind(b.id);
    };
    if (best && inLens) {
      take(best);
      return;
    }
    moveTo(at.x, at.y);
    if (!byTouch) return;
    // A finger has no hover: a tap right on a hiding place looks there and catches in one go.
    let under: (typeof bugs)[number] | undefined;
    let reach = 44;
    for (const b of bugs) {
      if (fixed.has(b.id) || asked.has(b.id)) continue;
      const d = b.screen.distanceTo(at);
      if (d < reach) [under, reach] = [b, d];
    }
    if (!under) return;
    const caught = under;
    clearTimeout(pounce);
    pounce = setTimeout(() => !open && !fixed.has(caught.id) && take(caught), reduced ? 0 : 420);
  };

  let byTouch = false;
  let pounce: ReturnType<typeof setTimeout> | undefined;
  const onDown = (e: PointerEvent) => {
    byTouch = e.pointerType !== "mouse";
  };

  // Touch: only the lens itself can be dragged, so a swipe anywhere else still scrolls the page.
  let dragged = false;
  function onGrab(e: PointerEvent) {
    if (e.pointerType !== "touch" || !handle) return;
    const grip = handle;
    const from = local(e);
    const start = aim.clone();
    dragged = false;
    grip.setPointerCapture(e.pointerId);
    const drag = (m: PointerEvent) => {
      const at = local(m);
      if (at.distanceTo(from) > 6) dragged = true;
      if (dragged) moveTo(start.x + at.x - from.x, start.y + at.y - from.y);
    };
    const drop = () => {
      grip.removeEventListener("pointermove", drag);
      grip.removeEventListener("pointerup", drop);
      grip.removeEventListener("pointercancel", drop);
      // The click that may follow a drag has gone by the next task.
      setTimeout(() => (dragged = false), 60);
    };
    grip.addEventListener("pointermove", drag);
    grip.addEventListener("pointerup", drop);
    grip.addEventListener("pointercancel", drop);
  }

  element.addEventListener("pointermove", onMove, { passive: true });
  element.addEventListener("pointerdown", onDown, { passive: true });
  element.addEventListener("click", onTap);
  if (matchMedia("(pointer: fine)").matches) element.style.cursor = "none";
  return stage;
}
