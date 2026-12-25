import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Vector3 } from "three";

/**
 * Small signed distance field modeller. Characters are described as blended
 * volumes and turned into one smooth skin, so an ear grows out of a head
 * without a seam and the ink outline has clean normals to push along.
 */
export type Sdf = (x: number, y: number, z: number) => number;
export type Vec3 = readonly [number, number, number];
export type Vec2 = readonly [number, number];

export const smoothUnion = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const smoothCut = (a: number, b: number, k: number) => -smoothUnion(-a, b, k);

export function ellipsoid(x: number, y: number, z: number, rx: number, ry: number, rz: number) {
  const k0 = Math.hypot(x / rx, y / ry, z / rz);
  const k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
}

/** A capsule whose radius changes from one end to the other. */
export function limb(x: number, y: number, z: number, a: Vec3, b: Vec3, ra: number, rb: number) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  const px = x - a[0], py = y - a[1], pz = z - a[2];
  const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
  return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h);
}

export function polygon(x: number, y: number, pts: readonly Vec2[]) {
  let d = Infinity;
  let sign = 1;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i++) {
    const ex = pts[j][0] - pts[i][0], ey = pts[j][1] - pts[i][1];
    const wx = x - pts[i][0], wy = y - pts[i][1];
    const t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
    const c1 = y >= pts[i][1], c2 = y < pts[j][1], c3 = ex * wy > ey * wx;
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) sign = -sign;
  }
  return sign * Math.sqrt(d);
}

/** A flat shape given thickness, with every edge rounded by `round`. */
export function slab(x: number, y: number, z: number, pts: readonly Vec2[], half: number, round: number) {
  const dx = polygon(x, y, pts);
  const dz = Math.abs(z) - half;
  return Math.min(Math.max(dx, dz), 0) + Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) - round;
}

const STEP = 0.0015;
function gradient(sdf: Sdf, x: number, y: number, z: number, out: Vector3, E = STEP) {
  return out.set(
    sdf(x + E, y, z) - sdf(x - E, y, z),
    sdf(x, y + E, z) - sdf(x, y - E, z),
    sdf(x, y, z + E) - sdf(x, y, z - E),
  );
}

/**
 * Surface nets, then each vertex is walked onto the true surface.
 * `soften` reads the normals over a wider step, which keeps toon shading free of speckle.
 */
export function meshSdf(sdf: Sdf, min: Vec3, max: Vec3, cell: number, soften = STEP): BufferGeometry {
  const nx = Math.ceil((max[0] - min[0]) / cell) + 1;
  const ny = Math.ceil((max[1] - min[1]) / cell) + 1;
  const nz = Math.ceil((max[2] - min[2]) / cell) + 1;
  const field = new Float32Array(nx * ny * nz);
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; ) {
        const d = sdf(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);
        // Far from the surface the sign cannot change, so skip ahead.
        const run = 1 + Math.max(0, Math.floor((Math.abs(d) / cell) * 0.45 - 1));
        const base = at(i, j, k);
        for (let s = 0; s < run && i < nx; s++, i++) field[base + s] = d;
      }

  const cells = new Int32Array(nx * ny * nz).fill(-1);
  const position: number[] = [];
  const normal: number[] = [];
  const g = new Vector3();
  const corner = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let inside = 0;
        for (let c = 0; c < 8; c++) {
          corner[c] = field[at(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))];
          if (corner[c] < 0) inside++;
        }
        if (inside === 0 || inside === 8) continue;
        let px = 0, py = 0, pz = 0, n = 0;
        for (let c = 0; c < 8; c++)
          for (let axis = 1; axis < 8; axis <<= 1) {
            if (c & axis) continue;
            const a = corner[c], b = corner[c | axis];
            if (a < 0 === b < 0) continue;
            const t = a / (a - b);
            px += (c & 1) + (axis === 1 ? t : 0);
            py += ((c >> 1) & 1) + (axis === 2 ? t : 0);
            pz += ((c >> 2) & 1) + (axis === 4 ? t : 0);
            n++;
          }
        let x = min[0] + (i + px / n) * cell;
        let y = min[1] + (j + py / n) * cell;
        let z = min[2] + (k + pz / n) * cell;
        for (let step = 0; step < 3; step++) {
          const len = gradient(sdf, x, y, z, g).length() / (2 * STEP);
          if (len < 1e-5) break;
          const move = Math.max(-cell, Math.min(cell, sdf(x, y, z) / len));
          g.normalize();
          x -= g.x * move;
          y -= g.y * move;
          z -= g.z * move;
        }
        gradient(sdf, x, y, z, g, soften).normalize();
        cells[at(i, j, k)] = position.length / 3;
        position.push(x, y, z);
        normal.push(g.x, g.y, g.z);
      }

  const index: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) index.push(a, c, b, a, d, c);
    else index.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const s = field[at(i, j, k)] < 0;
        if (s !== field[at(i + 1, j, k)] < 0)
          quad(cells[at(i, j - 1, k - 1)], cells[at(i, j, k - 1)], cells[at(i, j, k)], cells[at(i, j - 1, k)], !s);
        if (s !== field[at(i, j + 1, k)] < 0)
          quad(cells[at(i - 1, j, k - 1)], cells[at(i - 1, j, k)], cells[at(i, j, k)], cells[at(i, j, k - 1)], !s);
        if (s !== field[at(i, j, k + 1)] < 0)
          quad(cells[at(i - 1, j - 1, k)], cells[at(i, j - 1, k)], cells[at(i, j, k)], cells[at(i - 1, j, k)], !s);
      }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normal, 3));
  geometry.setIndex(new Uint32BufferAttribute(index, 1));
  return geometry;
}

/** Flat texture coordinates looking down the z axis. */
export function projectUv(geometry: BufferGeometry, min: Vec2, max: Vec2) {
  const p = geometry.getAttribute("position");
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (p.getX(i) - min[0]) / (max[0] - min[0]);
    uv[i * 2 + 1] = (p.getY(i) - min[1]) / (max[1] - min[1]);
  }
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  return geometry;
}

/** Where a ray along -z first meets the surface. */
export function touchZ(sdf: Sdf, x: number, y: number, from: number) {
  let z = from;
  for (let i = 0; i < 80; i++) {
    const d = sdf(x, y, z);
    if (d < 0.001) break;
    z -= d * 0.8;
    if (z < -from * 2) break;
  }
  return z;
}
