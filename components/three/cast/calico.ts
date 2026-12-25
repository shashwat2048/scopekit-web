import { BufferAttribute, Euler, Group, Matrix4, Quaternion, SphereGeometry, Vector3, type Mesh, type MeshToonMaterial, type Texture } from "three";
import { ellipsoid, limb, meshSdf, projectUv, slab, smoothCut, smoothUnion, touchZ, type Sdf, type Vec2, type Vec3 } from "../kit/sdf";
import { clamp, drum, lerp, Merge, put, smooth, turned, Tube, wire } from "../kit/shapes";
import type { Deform, ToonKit } from "../kit/toon";

/* Measured from the logo. One unit is the cat's head height over 1.8. The face looks along +z. */
const EAR: Vec2[] = [[0.42, 0.62], [1.0, 1.36], [1.02, 0.3]];

const headSdf: Sdf = (x, y, z) => {
  const ax = Math.abs(x);
  let d = ellipsoid(x, y - 0.04, z, 1.14, 0.88, 0.92);
  // Full cheeks low down make the head read as a kitten, not a ball.
  // The cheeks meet softly under the chin instead of in a crease.
  const cx = Math.sqrt(x * x + 0.03);
  d = smoothUnion(d, ellipsoid(cx - 0.52, y + 0.24, z - 0.16, 0.66, 0.56, 0.68), 0.3);
  const lean = z + 0.02 + (y - 0.6) * 0.12;
  let ear = slab(ax, y, lean, EAR, 0.07, 0.11);
  ear = smoothCut(ear, ellipsoid(ax - 0.86, y - 0.86, lean - 0.25, 0.26, 0.4, 0.17), 0.05);
  return smoothUnion(d, ear, 0.16);
};

/** Arms point at the viewer, so their rings are measured from the side. */
const SIDE = new Vector3(1, 0.02, 0).normalize();

export type Mood = "squint" | "open" | "happy";

function paintFaces(kit: ToonKit): Record<Mood, Texture> {
  const { css, patchCss } = kit.palette;
  const face = (mood: Mood) =>
    kit.paint(1024, [-1.5, -1.2], [1.5, 1.8], (c) => {
      const blob = (color: string, draw: () => void) => {
        c.fillStyle = color;
        c.beginPath();
        draw();
        c.fill();
      };
      const stroke = (w: number, draw: () => void) => {
        c.strokeStyle = css.ink;
        c.lineWidth = w;
        c.beginPath();
        draw();
        c.stroke();
      };
      c.fillStyle = css.cream;
      c.fillRect(-3, -3, 6, 6);
      // Dark fur over one ear, running down to the temple.
      blob(patchCss, () => {
        c.moveTo(-1.6, 1.9);
        c.lineTo(-0.5, 1.9);
        c.lineTo(-0.3, 1.0);
        c.bezierCurveTo(-0.02, 0.98, 0.06, 0.7, -0.14, 0.6);
        c.bezierCurveTo(-0.4, 0.5, -0.42, 0.42, -0.56, 0.24);
        c.bezierCurveTo(-0.72, 0.06, -0.95, 0.1, -1.6, 0.0);
      });
      // Dark fur around the telescope eye.
      blob(patchCss, () => c.ellipse(0.5, 0.1, 0.33, 0.37, -0.15, 0, 7));
      for (const s of [-1, 1])
        blob(css.peach, () => {
          c.moveTo(s * 0.95, 1.2);
          c.quadraticCurveTo(s * 0.62, 0.94, s * 0.6, 0.76);
          c.quadraticCurveTo(s * 0.76, 0.72, s * 0.97, 0.52);
          c.quadraticCurveTo(s * 1.06, 0.86, s * 0.95, 1.2);
        });
      blob(css.peach, () => c.ellipse(-0.72, -0.27, 0.17, 0.1, 0, 0, 7));
      blob(css.peach, () => c.ellipse(0.72, -0.27, 0.17, 0.1, 0, 0, 7));
      for (const [x, y] of [[-0.47, -0.2], [-0.38, -0.27], [-0.48, -0.33]]) blob(css.ink, () => c.arc(x, y, 0.022, 0, 7));
      for (const [x, y] of [[0.47, -0.3], [0.38, -0.34]]) blob(css.ink, () => c.arc(x, y, 0.022, 0, 7));

      if (mood === "squint")
        stroke(0.085, () => {
          c.moveTo(-0.66, 0.22);
          c.quadraticCurveTo(-0.44, 0.13, -0.29, 0.03);
          c.quadraticCurveTo(-0.44, -0.04, -0.67, -0.05);
        });
      if (mood === "happy")
        stroke(0.085, () => {
          c.moveTo(-0.68, 0.0);
          c.bezierCurveTo(-0.6, 0.24, -0.36, 0.24, -0.27, 0.0);
        });
      if (mood === "open") {
        blob(css.ink, () => c.ellipse(-0.47, 0.08, 0.17, 0.21, 0, 0, 7));
        blob(css.cream, () => c.ellipse(-0.41, 0.17, 0.06, 0.07, 0, 0, 7));
        blob(css.cream, () => c.arc(-0.53, 0.0, 0.028, 0, 7));
      }
      // Nose, then the small w of a pleased mouth.
      blob(css.ink, () => {
        c.moveTo(-0.13, -0.115);
        c.quadraticCurveTo(0, -0.075, 0.13, -0.115);
        c.quadraticCurveTo(0.17, -0.14, 0.12, -0.19);
        c.quadraticCurveTo(0.03, -0.27, 0, -0.27);
        c.quadraticCurveTo(-0.03, -0.27, -0.12, -0.19);
        c.quadraticCurveTo(-0.17, -0.14, -0.13, -0.115);
      });
      if (mood === "happy") {
        blob(css.ink, () => {
          c.moveTo(-0.17, -0.36);
          c.quadraticCurveTo(0, -0.4, 0.17, -0.36);
          c.bezierCurveTo(0.16, -0.66, -0.16, -0.66, -0.17, -0.36);
        });
        blob(css.orange, () => c.ellipse(0, -0.52, 0.09, 0.055, 0, 0, 7));
      }
      stroke(0.055, () => {
        c.moveTo(0, -0.24);
        c.lineTo(0, -0.32);
        c.moveTo(-0.23, -0.31);
        c.bezierCurveTo(-0.2, -0.42, -0.04, -0.42, 0, -0.32);
        c.bezierCurveTo(0.04, -0.42, 0.2, -0.42, 0.23, -0.31);
      });
    });
  return { squint: face("squint"), open: face("open"), happy: face("happy") };
}

/** Lets each ear turn on its own base while the head stays one skin. */
function earDeform(): Deform {
  return {
    id: "ears",
    uniforms: { uEars: { value: new Vector3() } },
    pars: "uniform vec3 uEars; attribute float ear;",
    body: `{
      float a = (ear < 0.0 ? uEars.x : uEars.y) * abs(ear);
      vec2 hinge = vec2(sign(ear) * 0.74, 0.6);
      vec2 q = p.xy - hinge;
      float s = sin(a), c = cos(a);
      if (ear != 0.0) p.xy = hinge + vec2(c * q.x - s * q.y, s * q.x + c * q.y);
    }`,
  };
}

const pawSdf: Sdf = (x, y, z) => {
  let d = ellipsoid(x, y, z, 0.33, 0.27, 0.3);
  for (const [tx, ty] of [[-0.19, -0.08], [0, -0.12], [0.19, -0.08]] as const)
    d = smoothUnion(d, ellipsoid(x - tx, y - ty, z - 0.2, 0.12, 0.14, 0.13), 0.06);
  return d;
};

const BARREL = { x: 0.5, length: 0.86, r0: 0.245, r1: 0.285 };
/** The scope is drawn at logo size, then brought down to suit a kitten. */
const SCOPE = 0.86;
/** Where the paw holds, measured along the scope from the eye. */
const GRIP_X = 0.92;
/** The pose from the logo: side on, pointing right and a little down. Everything else is a small tilt of this. */
export const REST = { headYaw: 0.28, headPitch: 0.04, roll: -0.07, yaw: 1.2, pitch: -0.2 };
const SHOULDER: Vec3 = [0.6, 0.3, -0.16];
const ELBOW: Vec3 = [1.24, 0.2, 0.42];
const barrelRadius = (x: number) => BARREL.r0 + ((x - BARREL.x) / BARREL.length) * (BARREL.r1 - BARREL.r0);
/** A point round the barrel. 0 faces the viewer, a quarter turn is the top edge, minus a quarter the bottom. */
const round = (x: number, angle: number, off: number): Vec3 => {
  const r = barrelRadius(x) + off;
  return [x, Math.sin(angle) * r, Math.cos(angle) * r];
};

/** Palm behind the barrel, and a short thumb that comes round underneath onto the lower front. */
const palmSdf: Sdf = (x, y, z) => {
  let d = ellipsoid(x - GRIP_X, y + 0.28, z + 0.15, 0.29, 0.26, 0.2);
  const a = round(0.765, -1.75, 0.08), b = round(0.77, -1.05, 0.098), c = round(0.83, -0.5, 0.102);
  d = smoothUnion(d, limb(x, y, z, a, b, 0.118, 0.106), 0.1);
  d = smoothUnion(d, limb(x, y, z, b, c, 0.106, 0.102), 0.04);
  // Hollowed to the barrel, a hair inside its surface so the two always meet.
  return -smoothUnion(-d, Math.hypot(y, z) - barrelRadius(x) + 0.03, 0.02);
};

export class Calico {
  readonly root = new Group();
  /** Turns with the pointer: face, whiskers and telescope. */
  readonly neck = new Group();
  readonly scope = new Group();
  private readonly face: MeshToonMaterial;
  private readonly moods: Record<Mood, Texture>;
  private readonly deform = earDeform();
  private readonly whiskers: Mesh[] = [];
  private readonly tail = new Tube(22, 12);
  private readonly rest = new Matrix4();
  /** One skin for chest, both arms and the holding palm. `hold` is 1 on the palm, which is then exactly rigid to the scope. */
  private readonly skin: Deform = {
    id: "body",
    uniforms: { uHand: { value: new Matrix4() }, uBreath: { value: 0 } },
    pars: "uniform mat4 uHand; uniform float uBreath; attribute float hold;",
    body: `{
      vec3 still = p;
      still.y += uBreath * max(0.0, p.y - 0.15);
      p = mix(still, (uHand * vec4(p, 1.0)).xyz, hold);
    }`,
  };
  private readonly torso: Group;
  private readonly dashes = new Group();

  constructor(kit: ToonKit) {
    const { palette: p } = kit;
    const fur = kit.toon({ color: p.cream, shade: [0.79, 0.68, 0.6] });
    const dark = kit.toon({ color: p.patch, shade: [0.5, 0.5, 0.55], edge: p.patch.clone().multiplyScalar(0.8) });

    // Head
    const head = projectUv(meshSdf(headSdf, [-1.36, -1.02, -1.1], [1.36, 1.66, 1.24], 0.05, 0.03), [-1.5, -1.2], [1.5, 1.8]);
    const pos = head.getAttribute("position");
    const ear = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const w = clamp((pos.getY(i) - 0.62) / 0.5, 0, 1) * clamp((Math.abs(pos.getX(i)) - 0.3) / 0.25, 0, 1);
      ear[i] = Math.sign(pos.getX(i)) * w * w * (3 - 2 * w);
    }
    head.setAttribute("ear", new BufferAttribute(ear, 1));
    this.moods = paintFaces(kit);
    this.face = kit.toon({ map: this.moods.squint, shade: [0.79, 0.68, 0.6], deform: this.deform });
    const headMesh = kit.part(kit.keep(head), this.face, { deform: this.deform });
    this.neck.add(headMesh);

    const ink = kit.toon({ color: p.ink });
    for (const s of [-1, 1])
      [0.17, 0, -0.17].forEach((dy, i) => {
        const x = s * 0.9;
        const y = -0.2 + dy * 0.8;
        const geo = kit.keep(
          wire([[0, 0, 0], [s * 0.32, dy * 0.34, -0.02], [s * 0.7, dy * 1.05 - 0.02, -0.1]], (u) => lerp(0.032, 0.02, u), 8, 7),
        );
        const w = kit.part(geo, ink, { ink: false });
        w.position.set(x, y, touchZ(headSdf, x, y, 1.4) - 0.01);
        w.userData.phase = i * 0.9 + (s > 0 ? 1.7 : 0);
        this.whiskers.push(w);
        this.neck.add(w);
      });

    this.buildScope(kit);
    this.scope.position.set(0.5, 0.1, 0.8);
    this.scope.scale.setScalar(SCOPE);
    this.neck.add(this.scope);

    // The torso is part of the body skin. This group only carries the tail.
    this.torso = new Group();
    this.torso.position.z = -0.34;
    const tail = kit.part(kit.keep(this.tail.geometry), dark);
    this.torso.add(tail);

    // The resting paw is part of the body skin too. Only its toe lines are drawn on.
    const toes = new Merge();
    for (const x of [-0.097, 0.097]) {
      const pts = [-0.2, -0.13, -0.05, 0.03].map((y) => [x, y, touchZ(pawSdf, x, y, 0.6) - 0.004] as const);
      toes.add(wire(pts, 0.022, 8, 6), p.ink);
    }
    this.resting = kit.part(kit.keep(toes.build()), ink, { ink: false, rim: false });
    this.resting.position.set(-1.1, 0.17, 0.72);
    this.resting.rotation.set(0.1, -0.1, 0.12);
    this.buildGrip(kit, fur);
    this.root.add(this.torso, this.neck, this.resting);
  }
  private readonly resting: Mesh;

  /**
   * The body, both arms and a closed hand. The hand works in three layers: palm behind,
   * the barrel through the middle, then toes over the top and a thumb across the front.
   * It is modelled once in the resting pose and never moves against the barrel.
   */
  private buildGrip(kit: ToonKit, fur: MeshToonMaterial) {
    this.aim(REST, 0);
    this.rest.copy(this.scopeInRoot());
    const wrist = new Vector3(GRIP_X, -0.36, -0.19).applyMatrix4(this.rest).toArray() as [number, number, number];
    const m = new Matrix4().copy(this.rest).invert().elements;
    this.resting.updateMatrix();
    const q = new Matrix4().copy(this.resting.matrix).invert().elements;
    const body: Sdf = (x, y, z) => {
      let d = ellipsoid(x, y + 0.1, z + 0.42, 0.92, 0.95, 0.6);
      d = smoothUnion(d, ellipsoid(x, y - 0.5, z + 0.29, 0.68, 0.6, 0.55), 0.3);
      // A fuller shoulder on the side that reaches out.
      d = smoothUnion(d, ellipsoid(x - 0.62, y - 0.08, z + 0.26, 0.5, 0.42, 0.5), 0.24);
      d = smoothUnion(d, ellipsoid(x - 0.9, y - 0.42, z + 0.04, 0.36, 0.36, 0.34), 0.16);
      d = smoothUnion(d, limb(x, y, z, SHOULDER, ELBOW, 0.34, 0.225), 0.2);
      d = smoothUnion(d, limb(x, y, z, ELBOW, wrist, 0.215, 0.15), 0.1);
      d = smoothUnion(
        d,
        SCOPE * palmSdf(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]),
        0.08,
      );
      d = smoothUnion(d, limb(x, y, z, [-0.5, 0.26, -0.08], [-1.04, 0.2, 0.55], 0.34, 0.22), 0.2);
      return smoothUnion(
        d,
        pawSdf(q[0] * x + q[4] * y + q[8] * z + q[12], q[1] * x + q[5] * y + q[9] * z + q[13], q[2] * x + q[6] * y + q[10] * z + q[14]),
        0.1,
      );
    };
    // The underside is left open. It is always inside the ledge.
    const geometry = kit.keep(meshSdf(body, [-1.6, -0.36, -1], [1.95, 1.5, 1.75], 0.04, 0.025));
    const pos = geometry.getAttribute("position");
    const hold = new Float32Array(pos.count);
    const v = new Vector3(), a = new Vector3(...ELBOW), ab = new Vector3(...wrist).sub(a);
    const c = new Vector3(...SHOULDER), cd = a.clone().sub(c);
    const back = new Matrix4().copy(this.rest).invert();
    this.palm = [];
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const fore = v.clone().sub(a).dot(ab) / ab.lengthSq();
      const upper = v.clone().sub(c).dot(cd) / cd.lengthSq();
      const reach = smooth(0.55, 0.95, v.x) * (v.z > 0 ? 1 : smooth(-0.4, 0, v.z));
      hold[i] = fore > 0 && upper > 0.6 ? Math.max(0.16, smooth(-0.35, 0.66, fore)) * reach : 0.16 * smooth(0.45, 1, upper) * reach;
      const local = v.applyMatrix4(back);
      if (local.y > -0.5 && Math.abs(local.x - GRIP_X) < 0.34 && local.z > -0.4) {
        hold[i] = 1;
        this.palm.push(i);
      }
    }
    geometry.setAttribute("hold", new BufferAttribute(hold, 1));
    this.grip = kit.part(geometry, kit.toon({ color: fur.color, shade: [0.79, 0.68, 0.6], deform: this.skin }), { deform: this.skin });
    this.root.add(this.grip);

    // Three toes come over the top from behind. Each is its own shape, so each has its own ink.
    for (const [x, end] of [[GRIP_X - 0.2, 0.74], [GRIP_X, 0.64], [GRIP_X + 0.2, 0.74]] as const) {
      const toe = new Tube(16, 20).draw(
        (u, o) => o.set(...round(x, lerp(3.3, end, u), 0.094)),
        (u) => lerp(0.082, 0.099, smooth(0.4, 0.9, u)),
        SIDE,
      );
      const part = kit.part(kit.keep(toe.geometry), fur);
      this.toes.push(part);
      this.scope.add(part);
    }
  }
  private readonly toes: Mesh[] = [];

  private readonly now = new Matrix4();
  private scopeInRoot() {
    this.neck.updateMatrix();
    this.scope.updateMatrix();
    return this.now.multiplyMatrices(this.neck.matrix, this.scope.matrix);
  }

  /** Points the head and the scope. The scope hangs off the head, so the head's turn is taken away first. */
  aim(a: typeof REST, lift: number) {
    this.neck.position.set(0, 1.16 + lift, 0.3);
    this.neck.rotation.set(a.headPitch, a.headYaw, a.roll, "YXZ");
    this.scope.quaternion.setFromEuler(this.angle.set(0, a.yaw - Math.PI / 2, a.pitch, "YZX")).premultiply(this.turn.copy(this.neck.quaternion).invert());
  }
  private readonly angle = new Euler();
  private readonly turn = new Quaternion();

  /** Built along +x from the eye outwards. */
  private buildScope(kit: ToonKit) {
    const { palette: p } = kit;
    const turn = (x: number) => put(x, 0, 0, 0, 0, -Math.PI / 2);
    const tubeMat = kit.toon({ color: p.violet, shade: [0.5, 0.42, 0.62] });
    const goldMat = kit.toon({ color: p.gold, shade: [0.78, 0.5, 0.26] });
    const add = (profile: Vec2[], x: number, mat: MeshToonMaterial, bevel = 0.04) => {
      const g = kit.keep(turned(profile, bevel, 44));
      g.applyMatrix4(turn(x));
      this.scope.add(kit.part(g, mat));
    };
    const ring = (x: number, r: number, w: number, r2 = r) => add([[0, 0], [r, 0], [r2, w], [0, w]], x, goldMat, 0.05);
    // Ink seams are real rings, so they stay crisp at every angle.
    const seams = new Merge();
    const seam = (x: number, r: number) => seams.add(drum(r, r, 0.034, 0.012, 44), p.ink, turn(x));
    for (const [x, r] of [[0.105, 0.292], [0.485, 0.25], [1.31, 0.35], [1.49, 0.384], [2.065, 0.505]] as const) seam(x, r);
    this.scope.add(kit.part(kit.keep(seams.build()), kit.toon({ vertexColors: true }), { ink: false, rim: false }));
    ring(-0.06, 0.31, 0.2, 0.29);
    add([[0, 0], [0.2, 0], [0.225, 0.42], [0, 0.42]], 0.12, tubeMat);
    add([[0, 0], [BARREL.r0, 0], [BARREL.r1, BARREL.length], [0, BARREL.length]], BARREL.x, tubeMat);
    ring(1.33, 0.355, 0.17, 0.375);
    add([[0, 0], [0.355, 0], [0.475, 0.66], [0, 0.66]], 1.48, tubeMat);
    // The front ring is hollow, with dark glass set back inside it.
    add([[0, 0], [0.52, 0], [0.55, 0.24], [0.45, 0.24], [0.44, 0.12], [0, 0.12]], 2.08, goldMat, 0.045);
    const glass = kit.keep(new SphereGeometry(1, 28, 16).applyMatrix4(put(2.2, 0, 0, 0, 0, 0, 0.09, 0.445, 0.445)));
    this.scope.add(kit.part(glass, kit.toon({ color: p.patch, shade: [0.45, 0.45, 0.5] }), { rim: false, inkScale: 0.5 }));

    // Painted highlights, as in the logo.
    const shine = new Merge();
    const streak = (x0: number, x1: number, r0: number, r1: number, a: number, w: number) =>
      shine.add(
        wire([[x0, Math.sin(a) * r0, Math.cos(a) * r0], [x1, Math.sin(a) * r1, Math.cos(a) * r1]], w, 3, 8),
        p.violet.clone().lerp(p.cream, 0.62),
      );
    streak(1.6, 1.95, 0.376, 0.436, 0.95, 0.04);
    shine.add(wire([[2.282, 0.1, 0.27], [2.29, 0.22, 0.19], [2.282, 0.3, 0.06]], 0.034, 8, 8), p.cream);
    this.scope.add(kit.part(kit.keep(shine.build()), kit.toon({ vertexColors: true, shade: [1, 1, 1] }), { ink: false, rim: false }));

    // Three gold ticks. They jump when something is in sight.
    const gold = kit.toon({ color: p.gold, shade: [1, 1, 1] });
    for (const a of [-0.55, 0, 0.55]) {
      const g = kit.keep(wire([[0, 0, 0], [0.26, 0, 0]], 0.036, 3, 8));
      const m = kit.part(g, gold, { inkScale: 0.8 });
      m.userData.angle = a;
      m.rotation.z = a;
      this.dashes.add(m);
    }
    // Fixed in front of the glass, flat to the viewer.
    this.dashes.position.x = 2.2;
    this.scope.add(this.dashes);
  }

  set mood(m: Mood) {
    this.face.map = this.moods[m];
  }

  /** `t` seconds of idle time, `spark` 0 to 1 excitement, `lean` -1 to 1 pulls the tail, `rays` shows the gold ticks. */
  pose(t: number, ears: Vec2, spark: number, lean: number, rays: number) {
    const breathe = Math.sin(t * 2.1);
    this.skin.uniforms.uBreath.value = breathe * 0.03;
    this.deform.uniforms.uEars.value.set(ears[0], ears[1], 0);
    this.whiskers.forEach((w) => {
      w.rotation.z = Math.sin(t * 2.6 + w.userData.phase) * 0.05 + spark * Math.sin(t * 31 + w.userData.phase) * 0.05;
    });
    this.dashes.children.forEach((m, i) => {
      const a = m.userData.angle as number;
      const r = 0.62 + Math.sin(t * 3.4 + i * 0.5) * 0.025 + spark * 0.07;
      m.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      m.visible = rays > 0.25;
      m.scale.setScalar((0.92 + spark * 0.2) * rays);
    });
    this.tail.draw(
      (u, o) => {
        const sway = (Math.sin(t * 1.7 - u * 2.4) * 0.3 + lean * 0.42) * u * u;
        const x = -0.7 - 1.0 * Math.sin(u * 2.0) + 0.34 * u * u + sway;
        o.set(x, -0.45 + 2.05 * u ** 1.25, -0.42 - 0.1 * u);
      },
      (u) => lerp(0.19, 0.155, u),
    );
  }

  /** Test hook: how far any part of the palm, thumb or toes sits from its place on the scope. */
  gripCheck() {
    const inverse = new Matrix4().copy(this.scope.matrixWorld).invert();
    let most = 0;
    for (const t of this.toes) {
      const e = new Matrix4().multiplyMatrices(inverse, t.matrixWorld).elements;
      new Matrix4().elements.forEach((v, i) => (most = Math.max(most, Math.abs(v - e[i]))));
    }
    const pos = this.grip.geometry.getAttribute("position"), hold = this.grip.geometry.getAttribute("hold");
    const back = new Matrix4().copy(this.rest).invert();
    const p = new Vector3(), q = new Vector3();
    for (const i of this.palm) {
      p.fromBufferAttribute(pos, i);
      q.copy(p).applyMatrix4(this.skin.uniforms.uHand.value);
      q.lerpVectors(p, q, hold.getX(i)).applyMatrix4(this.grip.matrixWorld).applyMatrix4(inverse);
      most = Math.max(most, q.distanceTo(p.applyMatrix4(back)));
    }
    return most;
  }
  private palm: number[] = [];
  private grip!: Mesh;

  /** Carries the hand along once `aim` has run. */
  reach() {
    this.skin.uniforms.uHand.value.copy(this.scopeInRoot()).multiply(this.back.copy(this.rest).invert());
  }
  private readonly back = new Matrix4();
}
