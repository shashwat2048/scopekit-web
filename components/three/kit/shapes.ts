import {
  BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, LatheGeometry, Matrix4, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { meshSdf, slab, type Vec2 } from "./sdf";

export const damp = (from: number, to: number, rate: number, dt: number) => to + (from - to) * Math.exp(-rate * dt);
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** A value on a spring: overshoots a little, then settles. */
export class Spring {
  velocity = 0;
  constructor(public value: number, private stiffness = 90, private damping = 11) {}
  to(target: number, dt: number) {
    // Two half steps stay stable when a frame is late.
    for (let i = 0; i < 2; i++) {
      this.velocity += ((target - this.value) * this.stiffness - this.velocity * this.damping) * dt * 0.5;
      this.value += this.velocity * dt * 0.5;
    }
    return this.value;
  }
  snap(v: number) {
    this.value = v;
    this.velocity = 0;
  }
  get resting() {
    return Math.abs(this.velocity) < 0.002;
  }
}

/** Collects painted pieces and joins them, so a whole prop costs one draw. */
export class Merge {
  private parts: BufferGeometry[] = [];
  add(source: BufferGeometry, color: Color, place?: Matrix4 | ((m: Matrix4) => void)) {
    const g = source.clone();
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    g.clearGroups();
    const count = g.getAttribute("position").count;
    if (!g.index) g.setIndex(Array.from({ length: count }, (_, i) => i));
    const rgb = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) color.toArray(rgb, i * 3);
    g.setAttribute("color", new BufferAttribute(rgb, 3));
    if (typeof place === "function") {
      const m = new Matrix4();
      place(m);
      g.applyMatrix4(m);
    } else if (place) g.applyMatrix4(place);
    this.parts.push(g);
    return this;
  }
  build() {
    const g = mergeGeometries(this.parts, false);
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    return g;
  }
}

const _t = new Matrix4();
/** Placement helper: move, then turn (x, y, z order), then scale. */
export function put(x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  const m = new Matrix4().makeTranslation(x, y, z);
  if (ry) m.multiply(_t.makeRotationY(ry));
  if (rx) m.multiply(_t.makeRotationX(rx));
  if (rz) m.multiply(_t.makeRotationZ(rz));
  return m.multiply(_t.makeScale(sx, sy, sz));
}

export const box = (w: number, h: number, d: number, r = 0.08, seg = 3) =>
  new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));

/** A turned solid along +y with soft rims. Each entry is [radius, height]. */
export function turned(profile: readonly Vec2[], bevel = 0.05, segments = 40) {
  const pts: Vector2[] = [];
  const src = profile.map(([r, y]) => new Vector2(r, y));
  const a = new Vector2(), b = new Vector2();
  src.forEach((p, i) => {
    if (i === 0 || i === src.length - 1) {
      pts.push(p);
      return;
    }
    a.copy(src[i - 1]).sub(p);
    b.copy(src[i + 1]).sub(p);
    const cut = Math.min(bevel, a.length() * 0.45, b.length() * 0.45);
    a.setLength(cut).add(p);
    b.setLength(cut).add(p);
    for (let s = 0; s <= 5; s++) {
      const t = s / 5;
      pts.push(
        new Vector2(
          (1 - t) ** 2 * a.x + 2 * t * (1 - t) * p.x + t * t * b.x,
          (1 - t) ** 2 * a.y + 2 * t * (1 - t) * p.y + t * t * b.y,
        ),
      );
    }
  });
  return new LatheGeometry(pts, segments);
}
export const drum = (r0: number, r1: number, h: number, bevel = 0.05, segments = 40) =>
  turned([[0, 0], [r0, 0], [r1, h], [0, h]], bevel, segments);

export function sparkle(r = 0.4, depth = 0.07, waist = 0.3) {
  const pts: Vec2[] = [];
  for (let q = 0; q < 4; q++)
    for (let s = 0; s < 6; s++) {
      const t = s / 6;
      const k = 1 - (1 - waist) * Math.sin(t * Math.PI) ** 0.8;
      const a = ((q + t) * Math.PI) / 2;
      pts.push([Math.sin(a) * r * k, Math.cos(a) * r * k]);
    }
  const e = r + 0.12;
  return meshSdf((x, y, z) => slab(x, y, z, pts, depth, 0.05), [-e, -e, -depth - 0.12], [e, e, depth + 0.12], 0.045);
}

const CAP = 5;
/**
 * A soft tube that can be redrawn every frame without new memory: arms, tails,
 * whiskers, pipes. Ends are true half spheres.
 */
export class Tube {
  readonly geometry = new BufferGeometry();
  private readonly position: BufferAttribute;
  private readonly normal: BufferAttribute;
  private readonly points: Vector3[];
  private readonly rings: number;
  constructor(private readonly steps: number, private readonly sides = 10) {
    this.points = Array.from({ length: steps + 1 }, () => new Vector3());
    this.rings = steps + 1 + CAP * 2;
    const count = this.rings * (sides + 1);
    this.position = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
    this.normal = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
    const index: number[] = [];
    for (let r = 0; r < this.rings - 1; r++)
      for (let s = 0; s < sides; s++) {
        const a = r * (sides + 1) + s, b = a + sides + 1;
        index.push(a, a + 1, b, b, a + 1, b + 1);
      }
    this.geometry.setAttribute("position", this.position);
    this.geometry.setAttribute("normal", this.normal);
    this.geometry.setIndex(index);
  }

  /** `flat` squashes the tube along its own up direction. */
  draw(path: (u: number, out: Vector3) => unknown, radius: (u: number) => number, up: Vector3 = UP, flat = 1) {
    const { steps, points, sides, position, normal, rings } = this;
    for (let i = 0; i <= steps; i++) path(i / steps, points[i]);
    for (let r = 0; r < rings; r++) {
      const i = clamp(r - CAP, 0, steps);
      const u = i / steps;
      T.copy(points[Math.min(i + 1, steps)]).sub(points[Math.max(i - 1, 0)]).normalize();
      S.crossVectors(up, T).normalize();
      N.crossVectors(T, S);
      let rad = radius(u);
      let along = 0;
      let lean = 0;
      C.copy(points[i]);
      if (r < CAP || r >= rings - CAP) {
        const start = r < CAP;
        const a = ((start ? r : rings - 1 - r) / CAP) * (Math.PI / 2);
        along = (start ? -1 : 1) * rad * Math.cos(a);
        lean = (start ? -1 : 1) * Math.cos(a);
        rad *= Math.sin(a);
        C.addScaledVector(T, along);
      }
      const w = Math.sqrt(1 - lean * lean);
      for (let s = 0; s <= sides; s++) {
        const a = (s / sides) * Math.PI * 2;
        const cs = Math.cos(a), sn = Math.sin(a);
        const k = r * (sides + 1) + s;
        position.setXYZ(
          k,
          C.x + (S.x * cs + N.x * sn * flat) * rad,
          C.y + (S.y * cs + N.y * sn * flat) * rad,
          C.z + (S.z * cs + N.z * sn * flat) * rad,
        );
        V.set(0, 0, 0).addScaledVector(S, cs * w).addScaledVector(N, (sn * w) / flat).addScaledVector(T, lean).normalize();
        normal.setXYZ(k, V.x, V.y, V.z);
      }
    }
    position.needsUpdate = normal.needsUpdate = true;
    return this;
  }
}
const UP = new Vector3(0.05, 0.1, 1).normalize();
const T = new Vector3(), S = new Vector3(), N = new Vector3(), C = new Vector3(), V = new Vector3();

type P3 = readonly [number, number, number];

/** A smooth path through every point. */
export function curve(points: readonly P3[]) {
  const v = points.map((p) => new Vector3(...p));
  return (u: number, out: Vector3) => {
    if (v.length === 2) return out.lerpVectors(v[0], v[1], u);
    const f = u * (v.length - 1);
    const i = Math.min(Math.floor(f), v.length - 2);
    const t = f - i;
    const p1 = v[i], p2 = v[i + 1];
    const p0 = v[i - 1] ?? p1, p3 = v[i + 2] ?? p2;
    const h = (a: number, b: number, c: number, d: number) =>
      0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    return out.set(h(p0.x, p1.x, p2.x, p3.x), h(p0.y, p1.y, p2.y, p3.y), h(p0.z, p1.z, p2.z, p3.z));
  };
}

/** A tube that never moves, through the given points. */
export function wire(points: readonly P3[], radius: number | ((u: number) => number), steps = 16, sides = 8, up?: Vector3) {
  return new Tube(points.length === 2 ? Math.min(steps, 3) : steps, sides)
    .draw(curve(points), typeof radius === "number" ? () => radius : radius, up).geometry;
}

/** A flat strip of cloth with a swallowtail end. Redrawn every frame. */
export class Ribbon {
  readonly geometry = new BufferGeometry();
  private readonly position: BufferAttribute;
  private readonly normal: BufferAttribute;
  private readonly sides = 16;
  constructor(private readonly steps: number, private readonly notch: number) {
    const count = (steps + 1) * (this.sides + 1);
    this.position = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
    this.normal = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
    const index: number[] = [];
    for (let r = 0; r < steps; r++)
      for (let s = 0; s < this.sides; s++) {
        const a = r * (this.sides + 1) + s, b = a + this.sides + 1;
        index.push(a, a + 1, b, b, a + 1, b + 1);
      }
    this.geometry.setAttribute("position", this.position);
    this.geometry.setAttribute("normal", this.normal);
    this.geometry.setIndex(index);
  }

  draw(path: (u: number, out: Vector3) => unknown, width: (u: number) => number, thick: number) {
    const { steps, sides, position, normal } = this;
    for (let r = 0; r <= steps; r++)
      for (let s = 0; s <= sides; s++) {
        const a = (s / sides) * Math.PI * 2;
        const cs = Math.cos(a), sn = Math.sin(a);
        const u = (r / steps) * (1 - this.notch * (1 - Math.abs(cs)) * (r / steps));
        path(u, C);
        path(Math.min(1, u + 0.02), T);
        path(Math.max(0, u - 0.02), V);
        T.sub(V).normalize();
        // Cloth hangs with its face to the viewer and its width across the flow.
        S.crossVectors(FACE, T).normalize();
        N.crossVectors(T, S);
        const w = width(u), h = thick * Math.sqrt(1 - (r / steps) ** 6);
        const k = r * (sides + 1) + s;
        position.setXYZ(
          k,
          C.x + S.x * cs * w + N.x * sn * h,
          C.y + S.y * cs * w + N.y * sn * h,
          C.z + S.z * cs * w + N.z * sn * h,
        );
        V.set(0, 0, 0).addScaledVector(S, cs * thick).addScaledVector(N, sn * w);
        if (r === steps) V.addScaledVector(T, 0.3);
        V.normalize();
        normal.setXYZ(k, V.x, V.y, V.z);
      }
    position.needsUpdate = normal.needsUpdate = true;
  }
}
const FACE = new Vector3(0, 0, 1);
