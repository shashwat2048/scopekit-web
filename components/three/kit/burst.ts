import { Color, DynamicDrawUsage, Group, InstancedMesh, Matrix4, Quaternion, SphereGeometry, Vector3, type BufferGeometry } from "three";
import { sparkle } from "./shapes";
import type { ToonKit } from "./toon";

type Bit = { at: Vector3; go: Vector3; spin: number; turn: number; size: number; life: number; span: number };
const m = new Matrix4(), q = new Quaternion(), s = new Vector3(), Z = new Vector3(0, 0, 1);

/** A fixed pool of flying stars and dots. Nothing is created after start-up. */
export class Burst {
  readonly root = new Group();
  private readonly pools: { fill: InstancedMesh; hulls: InstancedMesh[]; bits: Bit[]; next: number }[] = [];
  private live = 0;

  constructor(kit: ToonKit, size: number, private readonly gravity: number, face?: Quaternion, count = 48, rim = true) {
    this.face = face ?? new Quaternion();
    const { gold, lime, orange, cream } = kit.palette;
    this.pool(kit, kit.keep(sparkle(0.5, 0.05, 0.32)), [gold, cream], count, size, rim);
    this.pool(kit, kit.keep(new SphereGeometry(0.2, 14, 10)), [lime, orange, gold], count, size, rim);
  }
  private readonly face: Quaternion;

  private pool(kit: ToonKit, geometry: BufferGeometry, colors: Color[], count: number, size: number, rim: boolean) {
    const fill = new InstancedMesh(geometry, kit.toon({ keepsColor: true }), count);
    const hulls = (rim ? (["ink", "rim"] as const) : (["ink"] as const)).map((kind) => {
      const h = new InstancedMesh(geometry, kit.hullMaterial(kind), count);
      h.renderOrder = kind === "rim" ? -100 : 0;
      h.instanceMatrix = fill.instanceMatrix;
      return h;
    });
    fill.instanceMatrix.setUsage(DynamicDrawUsage);
    m.makeScale(0, 0, 0);
    for (let i = 0; i < count; i++) {
      fill.setMatrixAt(i, m);
      fill.setColorAt(i, colors[i % colors.length]);
    }
    for (const x of [fill, ...hulls]) {
      x.frustumCulled = false;
      this.root.add(x);
    }
    const bits = Array.from({ length: count }, () => ({ at: new Vector3(), go: new Vector3(), spin: 0, turn: 0, size, life: 0, span: 1 }));
    this.pools.push({ fill, hulls, bits, next: 0 });
    kit.keep(fill);
  }

  /** `spread` and `lift` are speeds in units a second. */
  fire(at: Vector3, count: number, spread: number, lift: number, scale = 1) {
    for (const pool of this.pools)
      for (let i = 0; i < count; i++) {
        const b = pool.bits[pool.next];
        pool.next = (pool.next + 1) % pool.bits.length;
        const a = ((i + Math.random() * 0.6) / count) * Math.PI * 2;
        const v = spread * (0.55 + Math.random() * 0.6);
        b.at.copy(at);
        b.go.set(Math.cos(a) * v, Math.sin(a) * v, 0.2 * v).applyQuaternion(this.face);
        b.go.y += lift;
        b.spin = Math.random() * 6;
        b.turn = (Math.random() - 0.5) * 12;
        b.size = scale * (0.6 + Math.random() * 0.6);
        b.span = b.life = 0.6 + Math.random() * 0.5;
      }
    this.live = 1.2;
  }

  /** Aims the spray at a camera that does not look along z. */
  turn(face: Quaternion) {
    this.face.copy(face);
  }

  get busy() {
    return this.live > 0;
  }

  update(dt: number, size: number) {
    if (this.live <= 0) return;
    this.live -= dt;
    for (const { fill, bits } of this.pools) {
      bits.forEach((b, i) => {
        b.life = Math.max(0, b.life - dt);
        const t = b.life / b.span;
        b.go.multiplyScalar(Math.exp(-2.2 * dt));
        b.go.y -= this.gravity * dt;
        b.at.addScaledVector(b.go, dt);
        b.spin += b.turn * dt;
        const k = t <= 0 || this.live <= 0 ? 0 : size * b.size * Math.min(1, t * 2.2) * Math.min(1, (1 - t) * 8 + 0.3);
        q.setFromAxisAngle(Z, b.spin).premultiply(this.face);
        fill.setMatrixAt(i, m.compose(b.at, q, s.setScalar(k)));
      });
      fill.instanceMatrix.needsUpdate = true;
    }
  }
}
