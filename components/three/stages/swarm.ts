import { clamp, damp, lerp, smooth } from "../kit/shapes";

/**
 * Bugs on a wall. They amble until the pointer comes near, freeze, bolt the
 * other way, then stop and check that nobody followed. However wild it gets, each one
 * keeps its whole reach, legs and antennae included, clear of the others.
 */
export type Mode = "stroll" | "freeze" | "bolt" | "wary";
export type Walker = {
  x: number;
  y: number;
  heading: number;
  /** Direction of travel before the zigzag is added. */
  course: number;
  turn: number;
  speed: number;
  /** Walk phase, driven by distance covered, so feet keep up with the body. */
  stride: number;
  fear: number;
  scale: number;
  spin: number;
  hop: number;
  shiver: number;
  mode: Mode;
  /** in: on stage. pop: squashing. out: waiting off stage. */
  state: "in" | "pop" | "out";
  timer: number;
  clock: number;
  goal: number;
  think: number;
  nerve: number;
  blink: number;
  den: { x: number; y: number };
  /** How this one panics. */
  style: { pace: number; zig: number; rate: number; spins: number; hops: number; freeze: number };
};
/** `slant` moves the left edge right as it goes down, by this much per unit. */
export type Bounds = { x0: number; x1: number; y0: number; y1: number; slant?: number };
export type Spot = { x: number; y: number; r: number };

/** Twice the reach of a bug at its widest, feet to antenna tips. */
export const GAP = 1;
const STYLES = [
  { pace: 3.1, zig: 0.75, rate: 2.7, spins: 1, hops: 0.18, freeze: 0.35 },
  { pace: 2.6, zig: 0.45, rate: 3.4, spins: 0, hops: 0.42, freeze: 0.3 },
  { pace: 3.4, zig: 0.95, rate: 2.2, spins: 0, hops: 0.1, freeze: 0.4 },
  { pace: 2.8, zig: 0.55, rate: 3, spins: 2, hops: 0.22, freeze: 0.33 },
  { pace: 3.2, zig: 0.8, rate: 2.5, spins: 1, hops: 0.34, freeze: 0.38 },
];
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class Swarm {
  readonly walkers: Walker[] = [];
  startled = false;
  private time = 0;
  constructor(count: number, private readonly area: Bounds) {
    const w = area.x1 - area.x0;
    for (let i = 0; i < count; i++) {
      const heading = [0.35, 2.7, 0.2, 2.9, 3.4][i % 5];
      this.walkers.push({
        x: area.x0 + ((i + 0.6) / count) * w,
        y: i % 2 ? area.y0 + 0.06 : area.y1 - 0.06,
        heading, course: heading, goal: heading, turn: 0, speed: 0, stride: i * 1.3, fear: 0, scale: 1, spin: 0, hop: 0, shiver: 0,
        mode: "stroll", state: "in", timer: 0, clock: 0, think: 0.5 + i * 0.5, nerve: 0, blink: 1 + i * 0.7,
        den: { x: 0, y: 0 }, style: STYLES[i % STYLES.length],
      });
    }
  }

  private left(y: number) {
    return this.area.x0 + (this.area.slant ?? 0) * (this.area.y1 - y);
  }

  nearest(x: number, y: number, reach: number) {
    let best: Walker | undefined;
    for (const w of this.walkers) {
      const d = Math.hypot(w.x - x, w.y - y);
      if (w.state === "in" && w.scale > 0.4 && d < reach) [best, reach] = [w, d];
    }
    return best;
  }

  pop(w: Walker) {
    w.state = "pop";
    w.timer = 0.14;
  }

  /** The roomiest place away from the pointer. `far` weighs how much it matters that it is close by. */
  private shelter(w: Walker, spot: Spot, far: number) {
    let best = -9;
    const out = { x: w.x, y: w.y, room: 0 };
    for (let i = 0; i <= 14; i++)
      for (const v of [0, 0.5, 1]) {
        const y = lerp(this.area.y0, this.area.y1, v), x = lerp(this.left(y), this.area.x1, i / 14);
        const away = Math.hypot(x - spot.x, y - spot.y) - spot.r + 0.2;
        let room = away;
        for (const o of this.walkers) if (o !== w && o.state !== "out") room = Math.min(room, Math.hypot(x - o.x, y - o.y));
        // Distance from the fright counts most. Crowding counts a little, since neighbours make way.
        const score = Math.min(away, 2.4) + Math.min(room, 1.1) * 0.9 - far * Math.hypot(x - w.x, y - w.y);
        if (score > best) {
          best = score;
          Object.assign(out, { x, y, room });
        }
      }
    return out;
  }

  private enter(w: Walker, mode: Mode, clock: number) {
    w.mode = mode;
    w.clock = clock;
  }

  update(dt: number, spot: Spot, calm: boolean) {
    const { area, walkers } = this;
    this.time += dt;
    this.startled = false;
    for (const w of walkers) {
      if (w.state === "pop") {
        w.timer -= dt;
        w.scale = Math.max(0, w.timer / 0.14);
        if (w.timer <= 0) [w.state, w.timer] = ["out", 2.4 + Math.random()];
        continue;
      }
      if (w.state === "out") {
        w.timer -= dt;
        if (w.timer > 0) continue;
        const seat = this.shelter(w, spot, 0);
        if (seat.room < GAP) continue;
        Object.assign(w, { x: seat.x, y: seat.y, state: "in", scale: calm ? 1 : 0.001, speed: 0, turn: 0, fear: 0, nerve: 1.2, spin: 0, hop: 0 });
        w.heading = w.course = w.goal = w.x < (area.x0 + area.x1) / 2 ? 0 : Math.PI;
        this.enter(w, "stroll", 0);
      }
      w.scale = damp(w.scale, 1, 6, dt);
      const lit = Math.hypot(w.x - spot.x, w.y - spot.y) < spot.r + 0.12;
      this.startled ||= lit;
      w.clock -= dt;
      w.nerve = Math.max(0, w.nerve - dt);
      if (!calm) {
        w.blink -= dt;
        if (w.blink < 0) w.blink = 2 + Math.random() * 3;
      }

      if (lit && w.nerve <= 0 && (w.mode === "stroll" || w.mode === "wary")) this.enter(w, "freeze", w.style.freeze);
      else if (w.mode === "freeze" && w.clock <= 0) {
        w.den = this.shelter(w, spot, 0.12);
        this.enter(w, "bolt", 1.25 + Math.random() * 0.8);
      } else if (w.mode === "bolt") {
        const denLit = Math.hypot(w.den.x - spot.x, w.den.y - spot.y) < spot.r + 0.4;
        const there = Math.hypot(w.den.x - w.x, w.den.y - w.y) < 0.45;
        if (denLit || (there && w.clock > 0.25)) w.den = this.shelter(w, spot, there ? -0.1 : 0.05);
        if (w.clock <= 0) {
          if (lit) w.clock = 0.5;
          else this.enter(w, "wary", 1.3 + Math.random() * 0.7);
        }
      } else if (w.mode === "wary" && w.clock <= 0) {
        w.goal = w.course;
        this.enter(w, "stroll", 0);
      }

      const bolt = w.mode === "bolt";
      const total = calm ? 0 : 1;
      // Rises fast and falls away at the end of a run, so the zigzag has no corners in time.
      const wild = bolt ? total * smooth(-0.1, 0.35, w.clock) : 0;
      w.fear = damp(w.fear, w.mode === "freeze" ? 1 : bolt ? 0.7 : w.mode === "wary" ? 0.25 : 0, w.mode === "freeze" ? 22 : 7, dt);
      w.shiver = w.mode === "freeze" && !calm ? Math.sin(this.time * 58) * 0.014 * smooth(0, 0.08, w.clock) : 0;

      w.think -= dt;
      if (w.think < 0) {
        w.think = 1.6 + Math.random() * 2.4;
        w.goal = w.course + (Math.random() - 0.5) * 1.8;
      }
      let wx = Math.cos(w.goal), wy = Math.sin(w.goal) * 0.6;
      if (bolt) {
        const dx = w.den.x - w.x, dy = w.den.y - w.y, d = Math.hypot(dx, dy) + 0.05;
        wx = (dx / d) * 2;
        wy = (dy / d) * 1.4;
      }
      let brake = 1;
      const fx = Math.cos(w.heading), fy = Math.sin(w.heading);
      for (const o of walkers) {
        if (o === w || o.state === "out") continue;
        const dx = w.x - o.x, dy = w.y - o.y, gap = Math.hypot(dx, dy) + 1e-4;
        const reach = bolt || o.mode === "bolt" ? 1 : 0.6;
        if (gap > GAP + reach) continue;
        const push = (1 - (gap - GAP) / reach) * 2.4;
        wx += (dx / gap) * push;
        wy += (dy / gap) * push;
        // Someone right in front: slow down instead of shoving.
        const ahead = -(dx * fx + dy * fy) / gap;
        if (ahead > 0.25) brake = Math.min(brake, clamp((gap - GAP) / (bolt ? 0.4 : 0.25), bolt ? 0.12 : 0, 1));
      }
      const edge = (v: number) => clamp(1 - v / 0.35, 0, 1) * 2.6;
      wx += edge(w.x - this.left(w.y)) - edge(area.x1 - w.x);
      wy += edge(w.y - area.y0) - edge(area.y1 - w.y);

      const resting = w.mode === "freeze" || w.mode === "wary" || (calm && !bolt);
      // Wary bugs stand still and look left, then right.
      const glance = w.mode === "wary" && !calm ? Math.sin(w.clock * 5) * 1.5 : 0;
      const off = wrap(Math.atan2(wy, wx) - w.course);
      const most = resting ? 0 : bolt && !calm ? 10 : 2.4;
      const want = w.mode === "wary" ? glance : clamp(off * 8, -most, most);
      w.turn = damp(w.turn, want, bolt ? 18 : 12, dt);
      w.course += w.turn * dt;
      const zig = Math.sin(this.time * Math.PI * 2 * w.style.rate + w.style.pace * 9) * w.style.zig * wild;
      w.heading = damp(w.heading, w.course + zig, 22, dt);

      const cruise = resting ? 0 : bolt ? (calm ? 0.5 : w.style.pace * (0.45 + 0.55 * wild)) : 0.36;
      w.speed = damp(w.speed, cruise * Math.max(0.15, Math.cos(off)) * brake, w.mode === "freeze" ? 26 : bolt ? 13 : 6, dt);
      w.x += Math.cos(w.heading) * w.speed * dt;
      w.y += Math.sin(w.heading) * w.speed * dt;

      // Spins and hops happen on top of the run. Whole turns only, eased at both ends.
      const run = bolt && !calm ? clamp((1.15 - w.clock) / 0.75, 0, 1) : 0;
      w.spin = run > 0 && run < 1 ? smooth(0, 1, run) * Math.PI * 2 * Math.min(1, w.style.spins) * (w.style.spins > 1 ? -1 : 1) : 0;
      w.hop = damp(w.hop, wild * w.style.hops * Math.abs(Math.sin(this.time * 9 + w.style.pace)), 24, dt);
      w.stride += (w.speed * 14 + Math.abs(w.turn) * 1.6 + wild * 14) * dt;
    }
    this.separate(dt);
  }

  /** Whatever the steering missed is settled here, before anything is drawn. */
  private separate(dt: number) {
    const { area, walkers } = this;
    for (let pass = 0; pass < 40; pass++) {
      let clean = true;
      for (let i = 0; i < walkers.length; i++)
        for (let j = i + 1; j < walkers.length; j++) {
          const a = walkers[i], b = walkers[j];
          if (a.state === "out" || b.state === "out") continue;
          const dx = b.x - a.x, dy = b.y - a.y, gap = Math.hypot(dx, dy) + 1e-5;
          if (gap >= GAP - 1e-4) continue;
          clean = false;
          const k = (GAP - gap) / gap;
          // A bug that is popping holds its ground, and the other one gives way.
          const share = a.state === "pop" ? 0 : b.state === "pop" ? 1 : 0.5;
          a.x -= dx * k * share; a.y -= dy * k * share;
          b.x += dx * k * (1 - share); b.y += dy * k * (1 - share);
          const steps = (GAP - gap) * 8 * Math.min(1, dt * 60);
          a.stride += steps * share;
          b.stride += steps * (1 - share);
        }
      for (const w of walkers) {
        w.y = clamp(w.y, area.y0, area.y1);
        w.x = clamp(w.x, this.left(w.y), area.x1);
      }
      if (clean) break;
    }
  }

  get busy() {
    return this.walkers.some((w) => w.state !== "in" || w.scale < 0.99 || w.mode !== "stroll" || w.speed > 0.01);
  }
}
