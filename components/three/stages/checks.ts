import { BufferAttribute, BufferGeometry, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, Vector3 } from "three";
import { FORMS, sampleForm } from "../cast/forms";
import { clamp, damp, smooth } from "../kit/shapes";
import { probe } from "../kit/probe";
import type { Stage, StageContext } from "../kit/ToonStage";

export interface ChecksStageScene extends Stage {
  follow(progress: { readonly current: number | null }): void;
}

/** Pixels for one unit of a form. */
const unitFor = (width: number, height: number) =>
  width / height > 1.15 ? Math.min(width * 0.168, height * 0.4) : Math.min(width * 0.44, (height - 72) * 0.48);
const LAST = FORMS.length - 1;

const VERTEX = /* glsl */ `
attribute vec4 f0; attribute vec4 f1; attribute vec4 f2; attribute vec4 f3; attribute vec4 f4; attribute vec4 f5;
attribute vec4 seed;
uniform float uAt; uniform float uTime; uniform float uCalm; uniform float uUnit;
uniform float uDot[6];
uniform vec3 uPointer; uniform vec3 uColors[3];
varying vec3 vColor; varying float vSize;

vec4 form(int i) {
  if (i == 0) return f0;
  if (i == 1) return f1;
  if (i == 2) return f2;
  if (i == 3) return f3;
  if (i == 4) return f4;
  return f5;
}
// Small movements that say what the picture is about. w is the colour, plus 4 for loose dust.
vec3 alive(int i, vec4 f) {
  vec3 p = f.xyz;
  if (f.w > 3.5) return p + vec3(sin(uTime * 0.4 + seed.x * 30.0), cos(uTime * 0.33 + seed.y * 30.0), 0.0) * 0.05;
  float r = length(p.xy);
  if (i == 1) p.xy -= normalize(p.xy + 1e-4) * step(0.34, r) * (0.03 + 0.03 * sin(uTime * 2.6 + floor(atan(p.y, p.x) * 1.6) * 2.0));
  if (i == 2) p.x += sign(p.x) * step(0.2, abs(p.x)) * 0.02 * sin(uTime * 2.4);
  if (i == 3 && r > 0.55) {
    float a = -uTime * 0.7, c = cos(a), s = sin(a);
    p.xy = mat2(c, s, -s, c) * p.xy;
  }
  if (i == 4) p.xy += sign(f.z) * vec2(0.05, 0.02) * (0.5 + 0.5 * sin(uTime * 1.6));
  p.z *= i == 4 ? 0.0 : 1.0;
  return p;
}
void main() {
  int a = int(clamp(floor(uAt), 0.0, 4.0));
  vec4 A = form(a), B = form(a + 1);
  // Each form holds for a while. The change runs through the middle of the step, a little ragged.
  float t = smoothstep(0.26, 0.74, uAt - float(a));
  t = clamp(t * 1.35 - seed.w * 0.35, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 p = mix(alive(a, A), alive(a + 1, B), t);
  float open = sin(t * 3.14159);
  vec3 out3 = normalize(seed.xyz - 0.5);
  float swirl = open * (0.9 + seed.w);
  p.xy = mat2(cos(swirl), sin(swirl), -sin(swirl), cos(swirl)) * p.xy;
  p += out3 * open * (0.35 + 1.1 * seed.w * seed.w) * vec3(1.35, 1.0, 1.0);
  p += out3 * 0.006 * sin(uTime * 1.7 + seed.x * 40.0) * uCalm;

  vec2 away = p.xy - uPointer.xy;
  float d = length(away) + 1e-4;
  float push = uPointer.z * smoothstep(0.42, 0.0, d);
  p.xy += away / d * push * 0.2;
  p.z += push * 0.2;

  float ca = mod(A.w, 4.0), cb = mod(B.w, 4.0);
  vColor = mix(uColors[int(ca + 0.5)], uColors[int(cb + 0.5)], step(0.5, t));
  float size = mix(uDot[a] * (A.w > 3.5 ? 1.3 : 1.0), uDot[a + 1] * (B.w > 3.5 ? 1.3 : 1.0), t);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(2.0, size * uUnit / -mv.z);
  vSize = gl_PointSize;
}`;

const FRAGMENT = /* glsl */ `
varying vec3 vColor; varying float vSize;
void main() {
  float r = length(gl_PointCoord - 0.5) * vSize;
  float a = smoothstep(vSize * 0.5 + 0.25, vSize * 0.5 - 0.6, r);
  if (a < 0.02) discard;
  gl_FragColor = vec4(vColor, a);
  #include <colorspace_fragment>
}`;

export function createChecks({ kit, gl, element, reduced }: StageContext): ChecksStageScene {
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 40);
  // A bigger picture gets more dots, so they stay about the same size on every screen.
  const count = Math.round(clamp(36 * unitFor(element.clientWidth || 1280, element.clientHeight || 800), 4800, 13000));

  const geometry = kit.keep(new BufferGeometry());
  const dots: number[] = [];
  FORMS.forEach((form, i) => {
    const { points, dot } = sampleForm(form, count);
    geometry.setAttribute(`f${i}`, new BufferAttribute(points, 4));
    dots.push(dot);
  });
  geometry.setAttribute("seed", new BufferAttribute(Float32Array.from({ length: count * 4 }, () => Math.random()), 4));
  // three wants a position to count vertices by.
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));

  const { lime, gold, cream } = kit.palette;
  const material = kit.keep(new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uAt: { value: 0 }, uTime: { value: 0 }, uCalm: { value: reduced ? 0 : 1 }, uUnit: { value: 1 }, uDot: { value: dots },
      uPointer: { value: new Vector3() }, uColors: { value: [lime, gold, cream] },
    },
    transparent: true, depthTest: false, depthWrite: false,
  }));
  const swarm = new Points(geometry, material);
  swarm.frustumCulled = false;
  scene.add(swarm);

  let progress: { readonly current: number | null } = { current: 0 };
  let at = 0;
  let time = 0;
  let first = true;
  let dotUnit = 1;
  let settled = false;
  /** Where each form stands: x, y, size. */
  const places = FORMS.map(() => new Vector3(0, 0, 1));
  const stand = new Vector3();
  let again: ReturnType<typeof setTimeout> | undefined;

  // A few hundred dots stand in for each form. The loop turns, so it needs its whole circle.
  const outline = FORMS.map((_, i) => {
    const f = geometry.getAttribute(`f${i}`).array;
    const out: number[] = [];
    for (let k = 0; k < f.length; k += 4) {
      if (f[k + 3] > 3.5) continue;
      const far = Math.hypot(f[k], f[k + 1]);
      if (i === 3 && far > 0.55) {
        const a = k * 2.4;
        out.push(Math.cos(a) * far, Math.sin(a) * far);
      } else out.push(f[k], f[k + 1]);
    }
    const every = Math.ceil(out.length / 2 / 420);
    const some = out.filter((_, k) => Math.floor(k / 2) % every === 0);
    if (i === 3) {
      const rim = out.reduce((m, _, k) => (k % 2 ? m : Math.max(m, Math.hypot(out[k], out[k + 1]))), 0);
      for (let a = 0; a < 6.28; a += 0.08) some.push(Math.cos(a) * rim, Math.sin(a) * rim);
    }
    return some.map((v) => v * 1.05);
  });

  /**
   * On a wide stage each form takes the largest space that its own text leaves free.
   * The text is the section's list, one item for each form, in the same order.
   */
  const fitAroundText = (width: number, height: number, unit: number) => {
    const items = element.closest("section")?.querySelectorAll("li");
    if (items?.length !== FORMS.length) return;
    const origin = element.getBoundingClientRect();
    items.forEach((item, n) => {
      const range = document.createRange();
      range.selectNodeContents(item);
      const lines = [...range.getClientRects()].map((q) => [q.left - origin.left - 14, q.top - origin.top - 12, q.right - origin.left + 14, q.bottom - origin.top + 6]);
      const dots = outline[n];
      const clear = (cx: number, cy: number, size: number) => {
        for (let k = 0; k < dots.length; k += 2) {
          const x = cx + dots[k] * size, y = cy - dots[k + 1] * size;
          // Clear of the nav, the bottom edge and the progress dots too.
          if (y < 76 || y > height - 16 || x > width - 84) return false;
          for (const l of lines) if (x > l[0] && x < l[2] && y > l[1] && y < l[3]) return false;
        }
        return true;
      };
      for (let size = height * 0.4; size > height * 0.18; size -= height * 0.01) {
        let best: [number, number] | undefined;
        for (let cx = 0.5; cx < 0.77; cx += 0.01)
          for (let cy = 0.3; cy < 0.65; cy += 0.02)
            if ((!best || Math.abs(cx - 0.6) < Math.abs(best[0] - 0.6)) && clear(cx * width, cy * height, size)) best = [cx, cy];
        if (!best) continue;
        places[n].set(((best[0] - 0.5) * width) / unit, ((0.5 - best[1]) * height) / unit, size / unit);
        break;
      }
    });
  };
  const pointer = { x: 0, y: 0, on: 0, lean: new Vector2() };
  const ray = new Vector3();
  const onMove = (e: PointerEvent) => {
    const r = element.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = 1 - ((e.clientY - r.top) / r.height) * 2;
    pointer.on = Math.abs(pointer.x) < 1 && Math.abs(pointer.y) < 1 ? 1 : 0;
  };
  const onLeave = () => {
    pointer.on = 0;
  };
  if (!reduced) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
  }

  const stage: ChecksStageScene = {
    follow(next) {
      progress = next;
    },
    resize(width, height) {
      const aspect = width / height;
      const half = Math.tan((camera.fov * Math.PI) / 360);
      // Where the form goes, as parts of the stage, and how many pixels one unit gets. Forms reach one unit each way.
      // Wide: between the title, top left, and the text, bottom right. Narrow: below the nav.
      const wide = aspect > 1.15;
      const unit = unitFor(width, height);
      const cx = wide ? 0.6 : 0.5, cy = wide ? 0.5 : 0.5 + 30 / height;
      clearTimeout(again);
      if (wide && !settled) {
        // Measure once more when the headline font is in.
        settled = true;
        void document.fonts.ready.then(() => (again = setTimeout(() => stage.resize(width, height), 50)));
      }
      camera.aspect = aspect;
      camera.position.z = height / 2 / unit / half;
      camera.updateProjectionMatrix();
      const home = new Vector3(((cx - 0.5) * width) / unit, ((0.5 - cy) * height) / unit, 1);
      places.forEach((p) => p.copy(home));
      if (wide) fitAroundText(width, height, unit);
      material.uniforms.uUnit.value = (height * gl.getPixelRatio()) / (2 * half);
      dotUnit = material.uniforms.uUnit.value;
    },
    frame(dt) {
      if (!reduced) time += dt;
      const goal = clamp(progress.current ?? 0, 0, 1) * LAST;
      // Eased a little, so a jump from a dot link still plays the change.
      at = first || reduced ? (reduced ? Math.round(goal) : goal) : damp(at, goal, 7, dt);
      first = false;
      const u = material.uniforms;
      u.uAt.value = Math.min(at, LAST - 0.0001);
      if (at > LAST - 0.001) u.uAt.value = LAST - 0.0001;
      u.uTime.value = time;
      pointer.lean.x = damp(pointer.lean.x, pointer.on * pointer.x, 3, dt);
      pointer.lean.y = damp(pointer.lean.y, pointer.on * pointer.y, 3, dt);
      swarm.rotation.y = pointer.lean.x * 0.22 + Math.sin(time * 0.35) * 0.08;
      swarm.rotation.x = -pointer.lean.y * 0.12;
      const here = Math.min(Math.floor(at), LAST - 1);
      stand.lerpVectors(places[here], places[here + 1], smooth(0.26, 0.74, at - here));
      swarm.position.set(stand.x, stand.y, 0);
      swarm.scale.setScalar(stand.z);
      u.uUnit.value = dotUnit * stand.z;
      swarm.updateMatrixWorld();
      const p = u.uPointer.value as Vector3;
      const half = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      ray.set(pointer.x * half * camera.aspect - swarm.position.x, pointer.y * half - swarm.position.y, 0).divideScalar(stand.z);
      p.x = damp(p.x, ray.x, 14, dt);
      p.y = damp(p.y, ray.y, 14, dt);
      p.z = damp(p.z, pointer.on * smooth(2.2, 1.4, ray.length()), 6, dt);
      gl.render(scene, camera);
      probe(() => ({ forms: outline, places, unit: dotUnit / gl.getPixelRatio() / camera.position.z }));
    },
    // The page writes to a ref, which cannot wake a sleeping loop.
    busy: () => true,
    dispose() {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      clearTimeout(again);
      scene.clear();
    },
  };
  return stage;
}
