import { CylinderGeometry, Group, Matrix4, SphereGeometry, TorusGeometry, Vector3, type Color, type Mesh, type Object3D } from "three";
import { ellipsoid, limb, meshSdf, smoothUnion, type Sdf, type Vec3 } from "../kit/sdf";
import { box, curve, damp, drum, lerp, Merge, put, smooth, sparkle, Tube, turned, wire } from "../kit/shapes";
import type { ToonKit } from "../kit/toon";
import { gloveSdf } from "./bug";

export type SpotId = "closed-receiver" | "closed-merge" | "merge-itself" | "same-tap" | "two-processes";
export const SPOTS: readonly SpotId[] = ["closed-receiver", "closed-merge", "merge-itself", "same-tap", "two-processes"];

/** Where each bug hides, which way it faces, and where its star appears once it is caught. */
export const HIDEOUT: Record<SpotId, { at: Vec3; turn: Vec3; star: Vec3 }> = {
  "closed-receiver": { at: [-2.12, 1.02, 1.32], turn: [0, 0, -Math.PI / 2], star: [-3.1, 3.05, 0.9] },
  "closed-merge": { at: [1.02, 1.98, -2.62], turn: [0, -0.9, 0], star: [1.35, 2.75, -2.9] },
  "merge-itself": { at: [-2.35, 0.1, 4.02], turn: [0, -0.75, 0], star: [-1.45, 2.75, 3.2] },
  "same-tap": { at: [1.28, 0.1, 3.42], turn: [0, -1.9, 0], star: [2.35, 2.95, 2.45] },
  "two-processes": { at: [3.28, 0.1, -0.52], turn: [0, -1.1, 0], star: [2.7, 2.7, -1.4] },
};

const PIG: Sdf = (x, y, z) => {
  const az = Math.abs(z);
  let d = ellipsoid(x, y - 0.62, z, 0.66, 0.5, 0.5);
  d = smoothUnion(d, limb(x, y, z, [0.55, 0.6, 0], [0.74, 0.58, 0], 0.2, 0.19), 0.08);
  for (const lx of [0.34, -0.34]) d = smoothUnion(d, limb(x, y, az, [lx, 0.35, 0.25], [lx, 0.13, 0.27], 0.15, 0.13), 0.08);
  return smoothUnion(d, limb(x, y, az, [0.3, 0.98, 0.27], [0.4, 1.16, 0.34], 0.14, 0.05), 0.06);
};

const CLOSED_X = -3.1, CLOSED_Z = 0.9;
const LOOP: Vec3[] = [[-0.62, 0.66, 0], [-1.12, 0.86, 0], [-1.2, 1.6, 0], [-0.62, 2.04, 0], [-0.04, 1.72, 0], [0, 1.1, 0]];
const PIPE: Vec3[] = [[-1.25, 1.0, -2.5], [-0.7, 1.05, -2.5], [-0.42, 1.7, -2.6], [0.1, 2.35, -2.75], [0.95, 2.4, -2.9], [1.3, 1.95, -2.95]];
const TABLE: Vec3 = [2.7, 0, -1.4];

type Mover = { root: Object3D };

/** The points app as a small town. Built once, posed every frame. */
export class Town {
  readonly root = new Group();
  private readonly coins: Mesh[] = [];
  private readonly pigs: Object3D[] = [];
  private readonly loopPig: Object3D;
  private readonly lump: Mesh;
  private readonly dome: Mesh;
  private readonly glove: Object3D;
  private readonly robots: { root: Group; arm: Tube; from: Vector3; side: number }[] = [];
  private readonly shutter: Object3D;
  private readonly lamp: Mesh;
  private readonly stack: Object3D;
  private readonly stars: Record<SpotId, Mover & { grow: number }>;
  /** 1 while a fault is still live, easing to 0 once it is caught. */
  private readonly fault = Object.fromEntries(SPOTS.map((s) => [s, 1])) as Record<SpotId, number>;
  private readonly pipeAt = curve(PIPE);
  private readonly loopAt = curve(LOOP);
  private readonly a = new Vector3();
  private readonly b = new Vector3();

  constructor(kit: ToonKit) {
    const { palette: p } = kit;
    const solid = new Merge();
    const flat = new Merge();
    const steel = p.patch.clone().lerp(p.cream, 0.2);
    const ball = new SphereGeometry(1, 20, 14);
    const at = (m: Matrix4, x: number, z: number, turn: number, scale = 1) => put(x, 0, z, 0, turn, 0, scale).multiply(m);

    // Ground: two layers, like a toy base.
    solid.add(box(9.7, 0.5, 9.7, 0.22, 4), p.lime, put(0, -0.25, 0));
    solid.add(box(9.45, 0.62, 9.45, 0.22, 4), p.orange, put(0, -0.76, 0));
    const road = (x: number, z: number, w: number, d: number) => flat.add(box(w, 0.05, d, 0.024, 2), p.cream, put(x, 0.005, z));
    road(0, 0.62, 5.2, 1.25);
    road(0.2, -1.0, 1.15, 3.0);
    road(2.45, 0.2, 1.15, 2.1);
    road(0.55, 2.0, 1.15, 2.6);
    const shadow = (x: number, z: number, rx: number, rz: number, turn = 0) =>
      flat.add(new CylinderGeometry(1, 1, 0.02, 32), p.limeDeep, put(x, 0.012, z, 0, turn, 0, rx, 1, rz));

    // An account that is closed: shutter down, padlock on.
    const kiosk = (x: number, z: number, turn: number, s: number) => {
      const add = (g: ReturnType<typeof box>, c: Color, m: Matrix4) => solid.add(g, c, at(m, x, z, turn, s));
      shadow(x + 0.1, z + 0.1, 1.55 * s, 1.35 * s, turn);
      add(box(2.3, 0.22, 1.75, 0.08), p.patch, put(0, 0.11, 0));
      add(box(2.06, 1.75, 1.5, 0.12), p.cream, put(0, 1.05, 0));
      add(box(2.42, 0.3, 1.86, 0.13), p.orange, put(0, 2.02, 0));
      add(box(1.66, 1.34, 0.12, 0.05), p.ink, put(0, 0.88, 0.74));
      for (let i = 0; i < 5; i++)
        add(box(0.47, 0.11, 0.62, 0.05), i % 2 ? p.cream : p.orange, put(-0.92 + i * 0.46, 1.74, 1.0, 0.5));
    };
    const shutterParts = (x: number, z: number, turn: number, s: number, out: Merge) => {
      for (let i = 0; i < 6; i++) out.add(box(1.5, 0.19, 0.12, 0.055), steel, at(put(0, 0.36 + i * 0.205, 0.8), x, z, turn, s));
      out.add(box(0.4, 0.34, 0.18, 0.07), p.gold, at(put(-0.36, 0.42, 0.93), x, z, turn, s));
      out.add(new TorusGeometry(0.13, 0.042, 8, 18, Math.PI), steel, at(put(-0.36, 0.58, 0.93), x, z, turn, s));
    };
    kiosk(CLOSED_X, CLOSED_Z, Math.PI / 2, 1);
    kiosk(1.35, -2.95, 0, 0.82);
    const rattling = new Merge();
    shutterParts(CLOSED_X, CLOSED_Z, Math.PI / 2, 1, rattling);
    shutterParts(1.35, -2.95, 0, 0.82, solid);
    // A sleeping pig on the roof sign says whose account it is.
    for (const [x, z, turn, s] of [[CLOSED_X, CLOSED_Z, Math.PI / 2, 1], [1.95, -2.95, 0, 0.7]] as const) {
      const sign = (g: SphereGeometry | TorusGeometry | CylinderGeometry, c: Color, m: Matrix4, to = solid) => to.add(g, c, at(m, x, z, turn, s));
      const y = s === 1 ? 2.62 : 2.86;
      sign(new CylinderGeometry(0.46, 0.46, 0.16, 32), p.peach, put(0, y, 0.55, Math.PI / 2));
      for (const e of [-1, 1]) {
        sign(ball, p.peach, put(e * 0.32, y + 0.4, 0.55, 0, 0, e * 0.5, 0.15, 0.2, 0.09));
        sign(new TorusGeometry(0.085, 0.024, 6, 14, Math.PI), p.ink, put(e * 0.2, y + 0.1, 0.65, 0, 0, Math.PI), flat);
        sign(ball, p.ink, put(e * 0.07, y - 0.12, 0.71, 0, 0, 0, 0.032, 0.05, 0.02), flat);
      }
      sign(ball, p.peach, put(0, y - 0.12, 0.64, 0, 0, 0, 0.2, 0.15, 0.06));
    }
    const shut = kit.part(kit.keep(rattling.build()), kit.toon({ vertexColors: true }));
    this.shutter = shut;

    // The merge machine: two hoppers in, one pipe out.
    shadow(-2.2, -2.3, 1.75, 1.45);
    solid.add(box(2.4, 0.24, 1.9, 0.09), p.patch, put(-2.35, 0.12, -2.5));
    solid.add(box(2.16, 1.6, 1.66, 0.2, 4), p.gold, put(-2.35, 1.0, -2.5));
    solid.add(box(1.5, 0.86, 0.14, 0.06), p.patch, put(-2.35, 1.12, -1.66));
    for (const s of [-1, 1]) {
      solid.add(turned([[0, 0], [0.17, 0], [0.2, 0.18], [0.5, 0.56], [0.52, 0.68], [0.42, 0.66], [0.36, 0.54], [0, 0.54]], 0.04, 32), s < 0 ? p.peach : p.orange, put(-2.35 + s * 0.55, 1.74, -2.5));
      flat.add(ball, p.ink, put(-2.35 + s * 0.55, 2.3, -2.5, 0, 0, 0, 0.2, 0.012, 0.2));
      flat.add(wire([[s * 0.5, 0.26, 0], [s * 0.18, 0.12, 0], [0, -0.04, 0]], 0.045, 10, 8), p.lime, put(-2.35, 1.12, -1.56));
      solid.add(ball, s < 0 ? p.peach : p.orange, put(-2.35 + s * 0.5, 0.46, -1.68, 0, 0, 0, 0.1));
    }
    flat.add(wire([[0, -0.04, 0], [0, -0.3, 0]], 0.045, 3, 8), p.lime, put(-2.35, 1.12, -1.56));
    solid.add(wire(PIPE, 0.17, 34, 14), p.cream);
    for (const u of [0.02, 0.5, 0.97]) {
      this.pipeAt(u, this.a);
      solid.add(ball, p.orange, put(this.a.x, this.a.y, this.a.z, 0, 0, 0, 0.225));
    }

    // The account that merges into itself. Its pipe comes straight back.
    const loopHome = put(-1.45, 0, 3.2);
    shadow(-1.5, 3.25, 1.15, 0.72);
    solid.add(wire(LOOP, 0.13, 34, 12), p.gold, loopHome);

    // Send button
    shadow(2.35, 2.55, 1.28, 1.28);
    solid.add(drum(1.12, 1.04, 0.34, 0.09, 48), p.patch, put(2.35, 0, 2.45));
    solid.add(drum(0.82, 0.8, 0.16, 0.05, 44), p.gold, put(2.35, 0.32, 2.45));
    this.dome = kit.part(kit.keep(turned([[0, 0], [0.64, 0], [0.62, 0.2], [0.4, 0.37], [0, 0.42]], 0.16, 44)), kit.toon({ color: p.orange }));
    this.dome.position.set(2.35, 0.46, 2.45);
    // Its sign: a paper plane.
    solid.add(box(0.12, 1.5, 0.12, 0.04), p.patch, put(3.9, 0.75, 1.5));
    solid.add(box(0.14, 0.9, 1.1, 0.065), p.cream, put(3.9, 1.7, 1.5));
    flat.add(wire([[0, 0.2, 0.36], [0, -0.02, -0.36], [0, -0.24, 0.1], [0, -0.03, 0.12], [0, 0.2, 0.36]], 0.036, 40, 6, new Vector3(1, 0, 0)), p.orange, put(3.98, 1.72, 1.5, 0, Math.PI, 0));
    this.glove = new Group();
    const glove = kit.part(kit.keep(meshSdf(gloveSdf, [-0.75, -0.25, -0.4], [0.5, 1.1, 0.5], 0.05, 0.02)), kit.toon({ color: p.cream }));
    glove.add(kit.part(kit.keep(drum(0.3, 0.33, 0.24, 0.06, 28).translate(0, 0.86, 0)), kit.toon({ color: p.patch })));
    glove.position.set(0.22, 0, 0);
    this.glove.add(glove);
    this.glove.rotation.set(0.1, Math.PI / 4, -0.42);

    // Table and robots
    shadow(TABLE[0] + 0.1, TABLE[2] + 0.1, 1.9, 0.85, Math.PI / 4);
    solid.add(drum(0.36, 0.3, 0.6, 0.06, 32), p.patch, put(...TABLE));
    solid.add(drum(0.66, 0.66, 0.16, 0.07, 40), p.cream, put(TABLE[0], 0.58, TABLE[2]));
    const coinShape = drum(0.27, 0.27, 0.12, 0.035, 32);
    const pile = new Merge();
    [[0, 0], [0.03, 0.02], [-0.02, 0.03], [0.02, -0.02]].forEach(([x, z], i) => pile.add(coinShape, p.gold, put(x, i * 0.125, z)));
    this.stack = kit.part(kit.keep(pile.build()), kit.toon({ vertexColors: true, shade: [0.78, 0.5, 0.26] }));
    this.stack.position.set(TABLE[0], 0.74, TABLE[2]);

    const paint = kit.toon({ vertexColors: true });
    const plain = { ink: false, rim: false };
    for (const s of [-1, 1]) {
      const body = new Merge();
      const main = s < 0 ? p.orange : p.cream;
      body.add(box(0.86, 0.74, 0.64, 0.16, 4), main, put(0, 0.68, 0));
      body.add(box(0.94, 0.74, 0.74, 0.2, 4), main, put(0, 1.44, 0));
      body.add(box(0.72, 0.44, 0.12, 0.055), p.patch, put(0, 1.45, 0.35));
      for (const f of [-1, 1]) {
        body.add(box(0.3, 0.26, 0.46, 0.1), p.patch, put(f * 0.23, 0.15, 0.05));
        body.add(ball, p.gold, put(f * 0.5, 1.44, 0, 0, 0, 0, 0.09, 0.15, 0.15));
      }
      body.add(wire([[0, 1.78, 0], [0, 2.04, 0]], 0.035, 3, 8), p.patch);
      body.add(ball, p.gold, put(0, 2.1, 0, 0, 0, 0, 0.1));
      const marks = new Merge();
      for (const f of [-1, 1]) marks.add(ball, p.lime, put(f * 0.17, 1.5, 0.41, 0, 0, 0, 0.075, 0.1, 0.03));
      marks.add(wire([[-0.09, 1.35, 0.41], [0, 1.315, 0.42], [0.09, 1.35, 0.41]], 0.02, 8, 6), p.lime);
      const g = new Group();
      const mesh = kit.part(kit.keep(body.build()), paint);
      mesh.add(kit.part(kit.keep(marks.build()), paint, plain));
      g.add(mesh);
      g.position.set(TABLE[0] + s * 0.98, 0, TABLE[2] - s * 0.98);
      g.rotation.y = s < 0 ? 1.35 : 0.22;
      const arm = new Tube(10, 10);
      this.root.add(g, kit.part(kit.keep(arm.geometry), kit.toon({ color: p.patch, edge: p.patch.clone().multiplyScalar(0.6) })));
      this.robots.push({ root: g, arm, from: new Vector3(-s * 0.42, 0.78, 0.2), side: s });
    }

    // Trees, and a few coins left about
    for (const [x, z, s] of [[-4.05, -0.95, 0.8], [-3.9, 3.9, 1], [4.1, 3.9, 0.85], [-0.4, -4.1, 0.9], [4.1, -3.7, 1]] as const) {
      shadow(x + 0.08, z + 0.08, 0.55 * s, 0.55 * s);
      solid.add(drum(0.13, 0.1, 0.6, 0.03, 16), p.patch, put(x, 0, z, 0, 0, 0, s));
      solid.add(ball, p.limeDeep, put(x, 0.95 * s, z, 0, 0, 0, 0.5 * s));
      solid.add(ball, p.limeDeep, put(x, 1.45 * s, z, 0, 0, 0, 0.34 * s));
    }

    const ground = kit.part(kit.keep(solid.build()), kit.toon({ vertexColors: true }));
    this.root.add(ground, kit.part(kit.keep(flat.build()), kit.toon({ vertexColors: true, shade: [1, 1, 1] }), plain));

    // Pigs
    const pigBody = new Merge().add(meshSdf(PIG, [-0.85, -0.1, -0.7], [1.06, 1.34, 0.7], 0.075, 0.03), p.peach);
    pigBody.add(wire([[-0.62, 0.72, 0], [-0.78, 0.8, 0.06], [-0.76, 0.92, -0.04], [-0.88, 0.94, 0.02]], 0.035, 14, 8), p.peach);
    const pigMarks = new Merge();
    pigMarks.add(box(0.36, 0.05, 0.07, 0.02, 2), p.ink, put(-0.02, 1.115, 0));
    for (const s of [-1, 1]) {
      pigMarks.add(ball, p.ink, put(0.52, 0.84, s * 0.25, 0, 0, 0, 0.06, 0.085, 0.06));
      pigMarks.add(ball, p.cream, put(0.565, 0.875, s * 0.265, 0, 0, 0, 0.025));
      pigMarks.add(ball, p.ink, put(0.925, 0.585, s * 0.07, 0, 0, 0, 0.02, 0.05, 0.03));
    }
    const pigGeo = kit.keep(pigBody.build()), pigInk = kit.keep(pigMarks.build());
    const pig = (x: number, z: number, turn: number) => {
      const m = kit.part(pigGeo, paint);
      m.add(kit.part(pigInk, paint, plain));
      m.position.set(x, 0, z);
      m.rotation.y = turn;
      this.root.add(m);
      this.pigs.push(m);
      return m;
    };
    pig(-0.75, 1.0, -0.25);
    pig(0.2, -0.95, -0.75);
    this.loopPig = pig(-1.45, 3.2, 0);
    for (const [x, z, r] of [[-0.75, 1.0, 0.85], [0.2, -0.95, 0.85]] as const) shadow(x, z, r, r * 0.7);

    // Moving coins stand on edge, so their faces catch the eye.
    const spinCoin = kit.keep(coinShape.clone().translate(0, -0.06, 0).rotateZ(Math.PI / 2));
    const gold = kit.toon({ color: p.gold, shade: [0.78, 0.5, 0.26] });
    for (let i = 0; i < 6; i++) {
      const c = kit.part(spinCoin, gold);
      this.coins.push(c);
      this.root.add(c);
    }
    this.lump = kit.part(kit.keep(new SphereGeometry(0.26, 20, 14)), kit.toon({ color: p.cream }));
    this.lamp = kit.part(kit.keep(new SphereGeometry(0.17, 20, 14)), kit.toon({ color: p.orange }));
    this.lamp.position.set(-2.35, 1.92, -2.5);
    this.root.add(this.shutter, this.lump, this.lamp, this.dome, this.glove, this.stack);

    // Stars, one for each bug that has been caught
    const starShape = kit.keep(sparkle(0.52, 0.08, 0.34));
    this.stars = Object.fromEntries(
      SPOTS.map((id) => {
        const root = kit.part(starShape, gold);
        root.position.set(...HIDEOUT[id].star);
        root.rotation.y = Math.PI / 4;
        root.visible = false;
        this.root.add(root);
        return [id, { root, grow: 0 }];
      }),
    ) as unknown as Record<SpotId, Mover & { grow: number }>;
    ball.dispose();
    coinShape.dispose();
  }

  /** A coin on a hop from one place to another. `u` outside 0 to 1 hides it. */
  private hop(coin: Mesh, u: number, from: Vec3, to: Vec3, height: number, size = 1) {
    coin.visible = u > 0 && u < 1 && size > 0.02;
    if (!coin.visible) return;
    coin.position.set(lerp(from[0], to[0], u), lerp(from[1], to[1], u) + Math.sin(u * Math.PI) * height, lerp(from[2], to[2], u));
    coin.rotation.y = Math.PI / 4 + u * Math.PI * 2;
    coin.scale.setScalar(size * smooth(0, 0.15, u) * smooth(1, 0.85, u));
  }

  /**
   * Every fault has a tell on a loop. Catch the bug and the same prop starts to behave.
   * `joy` 0 to 1 makes everyone jump.
   */
  pose(t: number, dt: number, fixed: ReadonlySet<string>, joy: number, still: boolean) {
    const f = this.fault;
    for (const id of SPOTS) f[id] = still ? (fixed.has(id) ? 0 : 1) : damp(f[id], fixed.has(id) ? 0 : 1, 3, dt);
    const hopHeight = (phase: number) => joy * Math.abs(Math.sin(t * 6 + phase)) * 0.55;

    // An honest transfer between two open accounts.
    const c1 = (t / 2.6) % 1;
    this.hop(this.coins[0], c1 * 1.5, [-0.75, 1.2, 1.0], [0.2, 1.2, -0.95], 1.1);
    const gulp = smooth(0.62, 0.7, c1) * smooth(0.82, 0.72, c1);
    this.pigs[1].scale.set(1 + gulp * 0.06, 1 - gulp * 0.07, 1 + gulp * 0.06);
    const push = smooth(0.0, 0.06, c1) * smooth(0.16, 0.08, c1);
    this.pigs[0].scale.set(1 + push * 0.05, 1 - push * 0.08, 1 + push * 0.05);
    this.pigs.forEach((g, i) => (g.position.y = hopHeight(i * 1.3)));

    // 1. Coins still go to an account whose shutter is down, and it rattles.
    const c2 = (t / 3.1 + 0.4) % 1;
    this.hop(this.coins[1], c2 * 1.7, [-0.75, 1.2, 1.0], [-2.2, 0.5, 0.75], 0.9, f["closed-receiver"]);
    const knock = smooth(0.56, 0.6, c2) * smooth(0.86, 0.62, c2) * f["closed-receiver"];
    this.shutter.position.x = -knock * 0.05 + Math.sin(t * 24) * knock * 0.018;

    // 2. The merge machine pumps coins into a closed account.
    const c3 = (t / 2.9) % 1;
    this.lump.visible = f["closed-merge"] > 0.05;
    this.pipeAt(Math.min(0.96, c3 * 1.05), this.lump.position);
    this.lump.scale.setScalar(Math.max(0.01, f["closed-merge"] * smooth(0, 0.1, c3) * smooth(0.94, 0.86, c3)));
    this.hop(this.coins[2], c3 * 2.4 - 1.3, [-2.9, 3.05, -2.5], [-2.9, 2.3, -2.5], 0.2);
    this.hop(this.coins[3], c3 * 2.4 - 1.1, [-1.8, 3.05, -2.5], [-1.8, 2.3, -2.5], 0.2);
    this.lamp.scale.setScalar(1 + Math.sin(t * 4) * 0.14 * f["closed-merge"]);

    // 3. A pig pays itself, round and round, and swells a little each time.
    const c4 = (t / 2.3) % 1;
    const self = f["merge-itself"];
    const ring = this.coins[4];
    ring.visible = self > 0.05;
    this.loopAt(Math.min(1, c4 * 1.1), ring.position);
    ring.position.x -= 1.45;
    ring.position.z += 3.2;
    // It rides on the outside of the pipe, toward the viewer.
    ring.position.x += 0.2;
    ring.position.z += 0.2;
    ring.rotation.y = Math.PI / 4 + c4 * Math.PI * 2;
    ring.scale.setScalar(Math.max(0.01, self * smooth(0, 0.12, c4) * smooth(0.95, 0.85, c4)));
    const swell = smooth(0.84, 0.92, c4) * smooth(1, 0.93, c4) * self;
    this.loopPig.scale.set(1 + swell * 0.09, 1 + swell * 0.07, 1 + swell * 0.13);

    // 4. One tap becomes two. The second one fades once it is fixed.
    const c5 = (t / 2.7) % 1;
    const tap = (at: number) => smooth(at - 0.07, at, c5) * smooth(at + 0.09, at + 0.02, c5);
    const press = Math.max(tap(0.3), tap(0.5) * f["same-tap"]);
    this.glove.position.set(2.35, 1.22 - press * 0.36 + Math.sin(t * 2) * 0.03, 2.45);
    this.dome.scale.y = 1 - press * 0.42;
    this.hop(this.coins[5], (c5 - 0.52) * 2.4, [2.35, 0.9, 2.45], [2.9, 0.3, 3.9], 1.0, f["same-tap"]);

    // 5. Two robots grab the same coins together. Fixed, they take turns.
    const race = f["two-processes"];
    const c6 = t * 1.9;
    this.robots.forEach(({ root, arm, from, side }, i) => {
      const together = 0.5 + 0.5 * Math.sin(c6);
      const turns = smooth(-0.1, 0.8, Math.sin(c6 * 0.5 + i * Math.PI));
      const reach = still ? 1 : lerp(turns, together, race);
      root.position.y = hopHeight(i * 1.6 + 0.5);
      root.rotation.z = -side * 0.035 * reach;
      root.updateMatrix();
      this.a.copy(from).applyMatrix4(root.matrix);
      this.b.set(TABLE[0] + side * lerp(0.62, 0.3, reach), lerp(1.12, 1.2, reach) + joy * 0.9, TABLE[2] - side * lerp(0.62, 0.3, reach));
      const { a, b } = this;
      arm.draw(
        (u, o) => o.set(lerp(a.x, b.x, u) + Math.sin(u * Math.PI) * 0.12, lerp(a.y, b.y, u) - Math.sin(u * Math.PI) * 0.16, lerp(a.z, b.z, u) + Math.sin(u * Math.PI) * 0.12),
        (u) => 0.085 + smooth(0.82, 1, u) * 0.06,
      );
    });
    this.stack.rotation.z = Math.sin(t * 13) * 0.05 * race * (0.5 + 0.5 * Math.sin(c6)) * (still ? 0 : 1);

    for (const id of SPOTS) {
      const s = this.stars[id];
      s.grow = still ? (fixed.has(id) ? 1 : 0) : damp(s.grow, fixed.has(id) ? 1 : 0, 6, dt);
      s.root.visible = s.grow > 0.01;
      s.root.scale.setScalar(s.grow * (1 + Math.sin(s.grow * Math.PI) * 0.6));
      s.root.position.y = HIDEOUT[id].star[1] + Math.sin(t * 2 + HIDEOUT[id].star[0]) * 0.07 + joy * 0.2;
      s.root.rotation.z = Math.sin(t * 1.3 + HIDEOUT[id].star[0]) * 0.18;
    }
  }
}
