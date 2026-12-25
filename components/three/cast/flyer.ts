import { BufferGeometry, Float32BufferAttribute, Group, Vector2, Vector3, type Mesh } from "three";
import { ellipsoid, meshSdf, projectUv, slab, smoothUnion, touchZ, type Sdf, type Vec2, type Vec3 } from "../kit/sdf";
import { lerp, Merge, Ribbon, Tube, wire } from "../kit/shapes";
import type { ToonKit } from "../kit/toon";

/* Traced from plane-kitten.png: 240 pixels to a unit, origin at the middle of the drawing. */
const EAR: Vec2[] = [[0.3, 0.6], [0.99, 1.46], [1.04, 0.2]];
const headSdf: Sdf = (x, y, z) => {
  const ax = Math.abs(x);
  let d = ellipsoid(x, y - 0.06, z, 1.13, 0.8, 0.84);
  d = smoothUnion(d, ellipsoid(x, y + 0.3, z - 0.04, 0.86, 0.55, 0.74), 0.3);
  const ear = slab(ax, y, z + 0.04 + (y - 0.5) * 0.1, EAR, 0.07, 0.12);
  return smoothUnion(d, ear, 0.2);
};

/* Paper plane corners at rest. */
const NOSE: Vec3 = [2.42, 0.22, 0.45];
const FAR: Vec3 = [-1.55, -0.81, -0.62];
const FOLD: Vec3 = [-0.66, -1.36, 0.42];
const FOLD2: Vec3 = [-0.5, -1.84, 0.5];
const NEAR: Vec3 = [0.04, -2.22, 1.15];
const TAIL: Vec3 = [-0.96, -1.2, 0.2];
const KEEL: Vec3 = [-1.0, -2.05, 0.3];

function facet(...points: Vec3[]) {
  const g = new BufferGeometry();
  const flat = [points[0], points[1], points[2]].flat();
  g.setAttribute("position", new Float32BufferAttribute(flat, 3));
  g.computeVertexNormals();
  return g;
}

export class Flyer {
  readonly root = new Group();
  private readonly head = new Group();
  private readonly pupil = { value: new Vector2(-0.3, 0.0) };
  private readonly whiskers: Mesh[] = [];
  private readonly tails: { ribbon: Ribbon; phase: number; from: Vec3; to: Vec3; w: number }[] = [];
  private readonly streaks: Mesh[] = [];

  constructor(kit: ToonKit) {
    const { palette: p } = kit;
    const furShade = [0.32, 0.32, 0.34] as const;
    const glow = p.inkSoft.clone().multiplyScalar(2.6);
    const fur = kit.toon({ color: p.inkSoft, shade: furShade, edge: glow });
    const inkMat = kit.toon({ color: p.ink });
    const bare = { ink: false };

    // Head
    const paint = (blink: boolean) =>
      kit.paint(1024, [-1.5, -1.2], [1.5, 1.8], (c) => {
        const { css } = p;
        c.fillStyle = css.inkSoft;
        c.fillRect(-3, -3, 6, 6);
        c.fillStyle = c.strokeStyle = css.cream;
        c.beginPath();
        if (blink) {
          c.lineWidth = 0.1;
          c.moveTo(-0.8, 0.0);
          c.bezierCurveTo(-0.7, -0.2, -0.24, -0.2, -0.14, 0.0);
          c.stroke();
        } else {
          c.ellipse(-0.46, -0.01, 0.39, 0.36, 0, 0, 7);
          c.fill();
        }
        // The wink: a fat crescent.
        c.lineWidth = 0.05;
        c.beginPath();
        c.moveTo(0.27, -0.16);
        c.bezierCurveTo(0.36, 0.2, 0.74, 0.27, 0.83, -0.02);
        c.bezierCurveTo(0.68, 0.08, 0.46, 0.06, 0.27, -0.16);
        c.fill();
        c.stroke();
        // Open grin with little round cheeks.
        c.beginPath();
        c.moveTo(-0.17, -0.37);
        c.bezierCurveTo(-0.08, -0.46, 0.03, -0.42, 0.07, -0.33);
        c.bezierCurveTo(0.13, -0.42, 0.25, -0.41, 0.32, -0.33);
        c.bezierCurveTo(0.33, -0.55, 0.22, -0.74, 0.12, -0.74);
        c.bezierCurveTo(0.0, -0.74, -0.08, -0.56, -0.17, -0.37);
        c.fill();
        c.stroke();
        for (const [x, y] of [[-0.18, -0.355], [0.33, -0.32]]) {
          c.beginPath();
          c.arc(x, y, 0.05, 0, 7);
          c.fill();
        }
      });
    this.open = paint(false);
    this.shut = paint(true);
    const head = projectUv(meshSdf(headSdf, [-1.36, -1.0, -1.05], [1.36, 1.74, 1.0], 0.064), [-1.5, -1.2], [1.5, 1.8]);
    this.face = kit.toon({ map: this.open, shade: furShade, paleStays: true, edge: glow, pupil: { at: this.pupil, radius: new Vector2(0.115, 0.25) } });
    this.head.add(kit.part(kit.keep(head), this.face));
    for (const s of [-1, 1])
      [0.24, 0, -0.24].forEach((dy, i) => {
        const y = -0.22 + dy * 0.7;
        const w = kit.part(
          kit.keep(wire([[0, 0, 0], [s * 0.24, dy * 0.3 + 0.03, 0], [s * 0.52, dy * 1.0, -0.04]], (u) => lerp(0.05, 0.042, u), 8, 8)),
          inkMat, { ink: false },
        );
        w.position.set(s * (0.94 - Math.abs(dy) * 0.25), y, touchZ(headSdf, s * 0.8, y, 1.3) - 0.3);
        w.userData.phase = i + s;
        this.whiskers.push(w);
        this.head.add(w);
      });
    this.head.position.set(0.12, 0.9, -0.25);

    const bodySdf: Sdf = (x, y, z) => ellipsoid(x - 0.2, y + 0.3, z + 0.75, 0.82, 0.72, 0.62);
    this.root.add(this.head, kit.part(kit.keep(meshSdf(bodySdf, [-0.8, -1.2, -1.5], [1.2, 0.6, 0], 0.09)), fur));

    // Paws hooked over the far wing
    const pawSdf: Sdf = (x, y, z) => {
      let d = ellipsoid(x, y - 0.05, z, 0.34, 0.27, 0.27);
      for (const t of [-0.14, 0.14]) d = smoothUnion(d, ellipsoid(x - t, y + 0.13, z - 0.06, 0.17, 0.16, 0.19), 0.05);
      return d;
    };
    const paw = kit.keep(meshSdf(pawSdf, [-0.46, -0.42, -0.42], [0.46, 0.44, 0.44], 0.05));
    for (const [x, y, z, r] of [[-0.1, -0.35, 0.02, 0.1], [1.02, -0.06, 0.12, 0.2]] as const) {
      const m = kit.part(paw, fur);
      m.position.set(x, y, z);
      m.rotation.z = r;
      this.root.add(m);
    }

    // Scarf
    const cloth = kit.toon({ color: p.orange, shade: [0.72, 0.42, 0.45], doubleSided: false });
    const wrap = new Tube(40, 14).draw(
      (u, o) => {
        const a = -0.3 + u * Math.PI * 2.06;
        o.set(0.16 + Math.cos(a) * 0.76, -0.02 - Math.sin(a) * 0.1 + Math.cos(a) * 0.06, -0.38 + Math.sin(a) * 0.56);
      },
      (u) => 0.24 + Math.sin(u * 19) * 0.012,
      new Vector3(0, 1, 0),
      0.85,
    );
    this.root.add(kit.part(kit.keep(wrap.geometry), cloth));
    const knot = kit.keep(meshSdf((x, y, z) => ellipsoid(x, y, z, 0.2, 0.25, 0.2), [-0.3, -0.35, -0.3], [0.3, 0.35, 0.3], 0.06));
    const k = kit.part(knot, cloth);
    k.position.set(-0.62, -0.13, 0.0);
    k.rotation.z = 0.3;
    this.root.add(k);
    for (const t of [
      { ribbon: new Ribbon(26, 0.2), phase: 0, from: [-0.6, -0.12, -0.12], to: [-2.35, 0.14, -0.35], w: 0.36 },
      { ribbon: new Ribbon(22, 0.2), phase: 1.4, from: [-0.58, -0.2, -0.24], to: [-1.98, -0.62, -0.55], w: 0.25 },
    ] satisfies { ribbon: Ribbon; phase: number; from: Vec3; to: Vec3; w: number }[]) {
      this.tails.push(t);
      this.root.add(kit.part(kit.keep(t.ribbon.geometry), cloth));
    }

    // Plane
    const paper = kit.toon({ color: p.cream, shade: [0.84, 0.75, 0.66], doubleSided: true });
    const dark = kit.toon({ color: p.ink, doubleSided: true });
    const flat = { ink: false, rim: false };
    for (const [g, m] of [
      [facet(NOSE, FAR, FOLD), paper], [facet(NOSE, FOLD, FOLD2), dark], [facet(NOSE, FOLD2, NEAR), paper],
      [facet(TAIL, FOLD, KEEL), paper], [facet(FOLD, FOLD2, KEEL), dark],
    ] as const)
      this.root.add(kit.part(kit.keep(g), m, flat));
    const edges = new Merge();
    for (const [a, b] of [[NOSE, FAR], [FAR, FOLD], [FOLD, NOSE], [NOSE, NEAR], [NEAR, FOLD2], [FOLD2, NOSE], [TAIL, KEEL], [KEEL, FOLD2], [KEEL, FOLD], [TAIL, FOLD]])
      edges.add(wire([a, b], 0.05, 3, 8), p.ink);
    // Paper is thin, so its ink is drawn as real lines, as in the logo.
    this.root.add(kit.part(kit.keep(edges.build()), kit.toon({ vertexColors: true }), bare));

    for (const [x, y, len] of [[-1.35, -1.34, 0.85], [-1.24, -1.76, 0.5], [-2.0, -1.05, 0.42]] as const) {
      const m = kit.part(kit.keep(wire([[0, 0, 0], [-len * 0.5, -0.1 * len, 0], [-len, -0.32 * len, 0]], 0.062, 8, 8)), inkMat, bare);
      m.position.set(x, y, 0);
      this.streaks.push(m);
      this.root.add(m);
    }
  }
  private readonly open;
  private readonly shut;
  private readonly face;

  /** `wind` is how fast the plane feels: 0.6 drifting, up to 2 racing. */
  pose(t: number, wind: number, look: number, blink: boolean) {
    this.head.rotation.set(0.02 + Math.sin(t * 1.9) * 0.02, 0.2 + look * 0.12, 0.23 + Math.sin(t * 1.6 + 0.6) * 0.035, "YXZ");
    this.head.position.y = 0.9 + Math.sin(t * 1.9 - 0.7) * 0.03;
    this.pupil.value.set(-0.29 + look * 0.05, 0.0);
    this.face.map = blink ? this.shut : this.open;
    this.whiskers.forEach((w) => (w.rotation.z = Math.sin(t * 7 + w.userData.phase) * 0.05 * wind));
    for (const { ribbon, phase, from, to, w } of this.tails)
      ribbon.draw(
        (u, o) => {
          const wave = Math.sin(u * 5.4 - t * 5.2 * (0.6 + wind * 0.4) + phase);
          return o.set(
            lerp(from[0], to[0], u),
            lerp(from[1], to[1], u) + wave * 0.17 * u ** 0.8 + Math.sin(u * Math.PI) * 0.16,
            lerp(from[2], to[2], u) + Math.cos(u * 5.4 - t * 5.2 * (0.6 + wind * 0.4) + phase) * 0.1 * u,
          );
        },
        (u) => lerp(0.13, w, Math.min(1, u * 1.35) ** 0.7),
        0.045,
      );
    this.streaks.forEach((m, i) => {
      const c = (t * (0.7 + wind * 0.5) + i * 0.37) % 1;
      const grow = Math.sin(c * Math.PI);
      m.scale.set(0.35 + grow * 0.8, 1, 1);
      m.position.x = [-1.35, -1.24, -2.0][i] + 0.12 - c * 0.35 * wind;
    });
  }
}
