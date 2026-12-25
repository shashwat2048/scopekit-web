import { Group, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Object3D } from "three";
import { ellipsoid, limb, meshSdf, smoothUnion, type Vec3 } from "../kit/sdf";
import { Merge, put, wire } from "../kit/shapes";
import type { ToonKit } from "../kit/toon";

export type BugMood = {
  /** Walk phase. */
  stride: number;
  /** 0 calm, 1 scared stiff: small pupils, stiff antennae, raised shell. */
  fear: number;
  /** 0 to 1, how far the legs reach. Rises with speed. */
  reach?: number;
  hop?: number;
  /** Tips the antennae forward, for a view from above. */
  feel?: number;
  blink?: boolean;
};

/** About one unit long, walks along +x, back faces +y. */
export class Bug {
  readonly root = new Group();
  private readonly body = new Group();
  constructor(
    body: Object3D,
    private readonly eyes: Object3D,
    private readonly pupils: Object3D[],
    private readonly lids: Object3D,
    private readonly feelers: Object3D,
    private readonly legs: Object3D[],
  ) {
    this.body.add(body, eyes, lids, feelers);
    this.root.add(this.body, ...legs);
    lids.visible = false;
  }

  pose({ stride, fear, reach = 0, hop = 0, feel = 0, blink = false }: BugMood) {
    const swing = Math.sin(stride);
    const wide = 0.2 + reach * 0.12;
    this.legs[0].rotation.y = swing * wide;
    this.legs[1].rotation.y = -swing * wide;
    this.root.position.y = hop;
    this.body.position.y = Math.abs(Math.cos(stride)) * 0.04 + fear * 0.05;
    this.body.rotation.x = swing * 0.05;
    this.body.rotation.z = fear * 0.1;
    this.eyes.scale.setScalar(1 + fear * 0.2);
    for (const p of this.pupils) p.scale.setScalar(1 - fear * 0.55);
    this.feelers.rotation.z = feel - fear * 0.1;
    this.feelers.scale.z = 1 - fear * 0.4;
    this.eyes.visible = !blink;
    this.lids.visible = blink;
  }
}

const EYE: Vec3 = [0.4, 0.47, 0.17];

export function bugFactory(kit: ToonKit, options: { rim?: boolean; keepsColor?: boolean } = {}) {
  const { palette: p } = kit;
  const o = { rim: options.rim ?? true };
  const shellSdf = (x: number, y: number, z: number) => {
    const dome = ellipsoid(x + 0.12, y - 0.2, z, 0.48, 0.38, 0.42);
    // Flat belly, and a soft crease where the wing cases meet.
    const crease = Math.hypot(Math.max(0, x - 0.1), y - 0.6, z) - 0.05;
    return Math.max(Math.max(dome, 0.08 - y), -crease);
  };
  const headSdf = (x: number, y: number, z: number) =>
    smoothUnion(
      ellipsoid(x - 0.36, y - 0.24, z, 0.22, 0.2, 0.27),
      ellipsoid(x - 0.5, y - 0.18, z, 0.12, 0.11, 0.17),
      0.08,
    );
  const ball = new SphereGeometry(1, 20, 14);
  const body = new Merge()
    .add(meshSdf(shellSdf, [-0.7, 0, -0.55], [0.5, 0.7, 0.55], 0.055), p.lime)
    .add(meshSdf(headSdf, [0.05, -0.02, -0.36], [0.72, 0.52, 0.36], 0.05), p.inkSoft);
  // Seam and spots lie on the shell, so they never need an outline of their own.
  const marks = new Merge();
  marks.add(
    wire([[0.24, 0.47, 0], [0.05, 0.575, 0], [-0.2, 0.58, 0], [-0.42, 0.5, 0], [-0.57, 0.33, 0]], 0.024, 14, 6),
    p.ink,
  );
  const normal = new Vector3();
  for (const [x, z, r] of [[0.08, 0.2, 0.085], [-0.2, 0.23, 0.1], [-0.42, 0.13, 0.065], [0.08, -0.2, 0.085], [-0.2, -0.23, 0.1], [-0.42, -0.13, 0.065]] as const) {
    const t = 1 - ((x + 0.12) / 0.48) ** 2 - (z / 0.42) ** 2;
    const y = 0.2 + 0.38 * Math.sqrt(Math.max(0, t));
    normal.set((x + 0.12) / 0.23, (y - 0.2) / 0.144, z / 0.176).normalize();
    marks.add(ball, p.ink, put(x, y, z, Math.asin(normal.z), 0, -Math.asin(normal.x), r, 0.018, r));
  }
  const feelers = new Merge();
  for (const s of [1, -1]) {
    feelers.add(wire([[0, 0, 0.06 * s], [0.12, 0.34, 0.15 * s], [0.24, 0.56, 0.27 * s]], 0.024, 12, 8), p.ink);
    feelers.add(ball, p.orange, put(0.25, 0.59, 0.28 * s, 0, 0, 0, 0.06));
  }

  const eyes = new Merge();
  // One pupil, centred on itself, so it can shrink to a dot.
  const pupil = new Merge()
    .add(ball, p.ink, put(0, 0, 0, 0, 0, 0, 0.084))
    .add(ball, p.cream, put(0.026, 0.074, 0, 0, 0, 0, 0.026));
  const lids = new Merge();
  for (const s of [1, -1]) {
    const [x, y, z] = [EYE[0], EYE[1], EYE[2] * s];
    eyes.add(ball, p.cream, put(x, y, z, 0, 0, 0, 0.155));
    lids.add(ball, p.limeDeep, put(x, y, z, 0, 0, 0, 0.155));
    lids.add(new TorusGeometry(0.15, 0.022, 6, 20, Math.PI), p.ink, put(x, y, z, Math.PI / 2 - 0.5, 0, 0));
  }

  const legs = [new Merge(), new Merge()];
  ([[0.2, 0], [-0.08, 1], [-0.36, 0]] as const).forEach(([x, group]) => {
    for (const s of [1, -1]) {
      const g = s === 1 ? group : 1 - group;
      const out = (x + 0.08) * 0.5;
      legs[g].add(
        wire([[x, 0.17, 0.24 * s], [x + out * 0.5, 0.27, 0.44 * s], [x + out, 0.04, 0.58 * s]], 0.052, 12, 10, new Vector3(1, 0, 0)),
        p.ink,
      );
    }
  });

  const paint = kit.toon({ vertexColors: true, keepsColor: options.keepsColor, shade: [0.42, 0.62, 0.3] });
  const plain = kit.toon({ vertexColors: true, keepsColor: options.keepsColor });
  const keep = (m: Merge): BufferGeometry => kit.keep(m.build());
  const g = { marks: keep(marks), pupil: keep(pupil), feelers: keep(feelers), body: keep(body), eyes: keep(eyes), lids: keep(lids), legs: legs.map(keep) };
  ball.dispose();

  // Growing the eyes from their own centre looks like surprise. From the feet it looks like a bug.
  g.eyes.translate(-EYE[0], -EYE[1], 0);
  const bare = { ink: false, rim: false };
  const line = { rim: o.rim, inkScale: 0.75 };
  return () => {
    const eyesPart = kit.part(g.eyes, plain, line);
    const pupils = [1, -1].map((s) => {
      const m = kit.part(g.pupil, plain, bare);
      m.position.set(0.09, 0.075, (EYE[2] + 0.02) * s);
      eyesPart.add(m);
      return m;
    });
    const feelersPart = kit.part(g.feelers, plain, line);
    feelersPart.position.set(0.44, 0.36, 0);
    const bodyPart = kit.part(g.body, paint, line);
    bodyPart.add(kit.part(g.marks, plain, bare));
    eyesPart.position.set(EYE[0], EYE[1], 0);
    return new Bug(
      bodyPart,
      eyesPart,
      pupils,
      kit.part(g.lids, plain, line),
      feelersPart,
      g.legs.map((l) => kit.part(l, plain, { ink: false, rim: o.rim })),
    );
  };
}

/** A soft white glove for the send button: one finger out, the rest curled. */
export const gloveSdf = (x: number, y: number, z: number) => {
  let d = ellipsoid(x, y - 0.62, z, 0.36, 0.34, 0.27);
  d = smoothUnion(d, limb(x, y, z, [-0.2, 0.5, 0.05], [-0.22, 0.02, 0.05], 0.14, 0.125), 0.08);
  for (const [fx, r] of [[0.03, 0.14], [0.21, 0.13]] as const)
    d = smoothUnion(d, limb(x, y, z, [fx, 0.42, 0.12], [fx, 0.36, 0.2], r, r), 0.04);
  return smoothUnion(d, limb(x, y, z, [-0.28, 0.68, 0.16], [-0.46, 0.48, 0.22], 0.12, 0.1), 0.07);
};
