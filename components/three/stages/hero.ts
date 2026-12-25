import { Euler, Group, PerspectiveCamera, Raycaster, Scene, Vector2, Vector3 } from "three";
import { bugFactory } from "../cast/bug";
import { Calico, REST, type Mood } from "../cast/calico";
import { Burst } from "../kit/burst";
import { probe } from "../kit/probe";
import { box, clamp, damp, Merge, put, sparkle, Spring, wire } from "../kit/shapes";
import type { Stage, StageContext } from "../kit/ToonStage";
import { Swarm, type Walker } from "./swarm";

/* The whole picture: the wall, the cat and the reach of the telescope. */
const FRAME = { x0: -3.02, x1: 4.3, y0: -2.28, y1: 2.74 };
const WALL = { x0: -2.82, x1: 4.1, bottom: -2.12, front: 0.68 };
/** How near the pointer has to come before a bug notices. */
const SIGHT = 0.5;
const BUG = 0.45;
/** Where the eyepiece is when the cat has not moved, and how far the cat shuffles along the ledge. */
const EYE_X = 0.5;
const EYE_Y = 1.22;
const SCOOT = { min: -0.95, max: -0.15 };
/** How far the scope tilts with the hand still closed round it. */
const PITCH = { down: -1.05, up: 0.3 };
/** Barrel and target must agree this well before a bug counts as found. */
const FOUND = (7 * Math.PI) / 180;
/** How far the camera looks down. */
const TILT = 0.13;

export function createHero({ kit, gl, element, reduced, wake }: StageContext): Stage {
  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 1, 60);
  const p = kit.palette;
  scene.add(kit.light(-0.55, 1, 1.05));

  const cat = new Calico(kit);
  cat.root.position.set(-0.45, 0, -0.05);
  scene.add(cat.root);

  // Wall
  const width = WALL.x1 - WALL.x0;
  const cx = (WALL.x0 + WALL.x1) / 2;
  const tall = -0.02 - WALL.bottom;
  const wall = kit.part(kit.keep(box(width - 0.24, tall, 1.25, 0.24, 6)), kit.toon({
    color: p.orange,
    shade: [0.78, 0.55, 0.6],
  }));
  wall.position.set(cx, WALL.bottom + tall / 2, WALL.front - 0.625);
  const cap = kit.part(kit.keep(box(width, 0.34, 1.5, 0.165, 6)), kit.toon({
    color: p.patch, shade: [0.6, 0.6, 0.65], edge: p.patch.clone().multiplyScalar(0.7),
  }));
  cap.position.set(cx, -0.17, 0.02);
  // A few loose brick marks are enough to say wall.
  const bricks = new Merge();
  const dash = box(1, 0.045, 0.03, 0.014, 2);
  for (const [x, y, w] of [[-2.05, -0.72, 0.5], [-1.75, -0.98, 0.62], [0.55, -1.5, 0.62], [0.95, -1.24, 0.46], [3.0, -0.8, 0.55], [3.2, -1.06, 0.42], [-0.5, -0.8, 0.36], [-1.95, -1.78, 0.4], [2.3, -1.78, 0.5]] as const)
    bricks.add(dash, p.orange.clone().multiplyScalar(0.42), put(x, y, WALL.front, 0, 0, 0, w, 1, 1));
  dash.dispose();
  scene.add(wall, cap, kit.part(kit.keep(bricks.build()), kit.toon({ vertexColors: true, shade: [1, 1, 1] }), { ink: false, rim: false }));

  // The logo's gold star
  const gold = kit.toon({ color: p.gold, shade: [0.9, 0.62, 0.35] });
  const starShape = kit.keep(sparkle(0.27, 0.045, 0.3));
  const star = kit.part(starShape, gold);
  star.position.set(3.86, 0.4, 0);
  const small = kit.part(starShape, gold);
  small.position.set(-2.6, 1.75, -0.2);
  scene.add(star, small);

  // The bugs keep to the part of the wall that the scope can point at. Four fill it nicely, three on a phone.
  const lane = { x0: EYE_X + SCOOT.min + 1.42, x1: WALL.x1 - 0.68, y0: WALL.bottom + 0.5, y1: -0.74, slant: 0.6 };
  const swarm = new Swarm(element.clientWidth < 520 ? 3 : 4, lane);
  const spawn = bugFactory(kit);
  const inkFlat = kit.toon({ color: p.ink });
  const strokes = new Merge();
  for (const a of [-0.6, 0, 0.6])
    strokes.add(wire([[Math.sin(a) * 0.1, Math.cos(a) * 0.1, 0], [Math.sin(a) * 0.25, Math.cos(a) * 0.25, 0]], 0.026, 3, 8), p.ink);
  const startle = kit.keep(strokes.build());
  const bugs = swarm.walkers.map((walker) => {
    const bug = spawn();
    const holder = new Group();
    holder.rotation.order = "ZXY";
    holder.add(bug.root);
    // Ink ticks over the head while it stands frozen.
    const marks = new Group();
    marks.add(kit.part(startle, inkFlat, { ink: false, rim: false }));
    scene.add(holder, marks);
    return { walker, bug, holder, marks };
  });
  const burst = new Burst(kit, 1, 3.4);
  scene.add(burst.root);

  // Pointer.
  const pointer = { seen: false, touch: false, idle: 99, x: 0, y: 0 };
  const ray = new Raycaster();
  const ndc = new Vector2();
  const onStage = (clientX: number, clientY: number, out: Vector3) => {
    const r = element.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, 1 - ((clientY - r.top) / r.height) * 2);
    ray.setFromCamera(ndc, camera);
    const k = (WALL.front - ray.ray.origin.z) / ray.ray.direction.z;
    return out.copy(ray.ray.origin).addScaledVector(ray.ray.direction, k);
  };
  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.touch = e.pointerType === "touch";
    pointer.seen = true;
    pointer.idle = 0;
    if (reduced) wake();
  };
  const onLeave = () => {
    pointer.seen = false;
  };
  const tapAt = new Vector3();
  let joy = 0;
  const onTap = (e: MouseEvent) => {
    onStage(e.clientX, e.clientY, tapAt);
    const hit: Walker | undefined = swarm.nearest(tapAt.x, tapAt.y - 0.08, 0.8);
    if (!hit) return;
    burst.fire(tapAt.set(hit.x, hit.y + 0.08, WALL.front + 0.5), 9, 3.4, 1.2, 0.62);
    swarm.pop(hit);
    joy = 1.4;
    wake();
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  element.addEventListener("click", onTap);

  // The aim. One quick spring for the scope, a slightly later one for the head, and one for the shuffle.
  const yaw = new Spring(REST.yaw, 250, 29);
  const pitch = new Spring(REST.pitch, 250, 29);
  const headX = new Spring(0, 120, 20);
  const headY = new Spring(0, 120, 20);
  const scoot = new Spring(-0.45, 130, 21);
  const aim = { yaw: REST.yaw, pitch: REST.pitch, x: 0, y: 0 };
  let time = 1.1;
  let spark = 0;
  let twitch = 2.2;
  let twitchSide = 0;
  let peek = 5;
  let waddle = 0;

  /** What the scope is looking at, on the face of the wall. */
  const mark = new Vector3(3.4, 0.6, WALL.front);
  const hunt = { prey: undefined as Walker | undefined, wait: 1.2, seen: 0 };
  let byHand = false;

  /** Left alone for three seconds, or on a touch screen, the cat goes looking by itself. */
  const chooseMark = (dt: number) => {
    byHand = pointer.seen && pointer.idle < (pointer.touch ? 0.9 : 3);
    if (byHand || reduced) {
      if (pointer.seen) onStage(pointer.x, pointer.y, mark);
      hunt.prey = undefined;
      hunt.wait = 0.4;
      return;
    }
    hunt.wait -= dt;
    if (!hunt.prey && hunt.wait <= 0) {
      const calm = swarm.walkers.filter((w) => w.state === "in" && w.mode === "stroll" && w.nerve <= 0);
      hunt.prey = calm[Math.floor(Math.random() * calm.length)];
      hunt.seen = 0;
      if (!hunt.prey) hunt.wait = 0.4;
    }
    const prey = hunt.prey;
    if (!prey) return;
    if (prey.state !== "in" || prey.mode === "bolt") {
      hunt.prey = undefined;
      hunt.wait = 1.5 + Math.random();
      return;
    }
    // A slow scan: quick to start, gentle to arrive.
    mark.x = damp(mark.x, prey.x, 2.4, dt);
    mark.y = damp(mark.y, prey.y + 0.08, 2.4, dt);
  };

  const eye = new Vector3();
  const probeAt = new Vector3();
  const turn = new Euler();
  /** The angle on screen of a line from the eyepiece to a point in the world. */
  const screenAngle = (x: number, y: number, aspect: number) => Math.atan2(y - eye.y, (x - eye.x) * aspect);
  const barrelAngle = (yawAt: number, pitchAt: number) => {
    cat.scope.getWorldPosition(eye);
    probeAt.set(2, 0, 0).applyEuler(turn.set(0, yawAt - Math.PI / 2, pitchAt, "YZX")).add(eye).project(camera);
    eye.project(camera);
    return screenAngle(probeAt.x, probeAt.y, camera.aspect);
  };
  const markOnScreen = new Vector3();

  const look = (dt: number) => {
    aim.x = clamp((mark.x - 0.6) / 3, -1, 1);
    // Shuffle until the target is a comfortable reach away: outside the glass, and not too steep.
    const drop = EYE_Y - mark.y;
    const room = Math.max(drop * 0.7, Math.sqrt(Math.max(0, 6 - drop * drop)));
    const place = clamp(mark.x - EYE_X - room - 0.15, SCOOT.min, SCOOT.max);
    aim.yaw = REST.yaw + aim.x * 0.12;

    // Lines the barrel up with the target as the visitor sees it, perspective included.
    markOnScreen.copy(mark).project(camera);
    let a = PITCH.down, b = PITCH.up;
    barrelAngle(aim.yaw, 0);
    // Left of the eyepiece a side view cannot point, so it follows the height instead.
    const least = (0.9 * camera.projectionMatrix.elements[0]) / (camera.position.z - 1);
    const goal = Math.atan2(markOnScreen.y - eye.y, Math.max(markOnScreen.x - eye.x, least) * camera.aspect);
    for (let i = 0; i < 12; i++) {
      const mid = (a + b) / 2;
      if (barrelAngle(aim.yaw, mid) < goal) a = mid;
      else b = mid;
    }
    aim.pitch = (a + b) / 2;
    aim.y = clamp((aim.pitch - REST.pitch) / 0.5, -1, 1);
    if (reduced) {
      yaw.snap(aim.yaw);
      pitch.snap(aim.pitch);
      headX.snap(aim.x);
      headY.snap(aim.y);
      scoot.snap(place);
      return;
    }
    const from = scoot.value;
    scoot.to(place, dt);
    waddle += Math.abs(scoot.value - from) * 11;
    yaw.to(aim.yaw, dt);
    pitch.to(aim.pitch, dt);
    headX.to(aim.x, dt);
    headY.to(aim.y, dt);
  };

  /** How far off the barrel is from a point on the wall, on screen, in radians. */
  const missBy = (x: number, y: number) => {
    const line = barrelAngle(yaw.value, pitch.value);
    markOnScreen.set(x, y, WALL.front + 0.2).project(camera);
    return Math.abs(line - screenAngle(markOnScreen.x, markOnScreen.y, camera.aspect));
  };

  const pose = { ...REST };
  const poseCat = () => {
    const hx = headX.value, hy = headY.value;
    pose.yaw = yaw.value;
    pose.pitch = pitch.value;
    pose.headYaw = REST.headYaw + hx * 0.07;
    pose.headPitch = REST.headPitch - hy * 0.08;
    // Side to side as it shuffles, still again as it stops.
    const step = Math.sin(waddle) * clamp(Math.abs(scoot.velocity) * 0.5, 0, 1);
    cat.root.position.x = scoot.value;
    cat.root.rotation.z = step * 0.03;
    // A pointer on the left gets a lean and an ear, never a swing of the scope.
    pose.roll = REST.roll - hx * 0.05 + hy * 0.05 + step * 0.05;
    cat.aim(pose, reduced ? 0 : Math.sin(time * 2.1) * 0.022 + Math.abs(step) * 0.05);
    const left = clamp(-hx, 0, 1);
    const ears: [number, number] = [left * 0.2 + spark * 0.05, left * 0.12 - spark * 0.05];
    if (twitch < 0.4) ears[twitchSide] += Math.sin((twitch / 0.4) * Math.PI) ** 2 * (twitchSide ? -0.2 : 0.2);
    cat.pose(time, ears, spark, -hx, clamp((0.12 - pose.pitch) / 0.14, 0, 1) * clamp((pose.pitch + 0.52) / 0.12, 0, 1));
    cat.reach();
    const mood: Mood = joy > 0 ? "happy" : peek < 0.75 && peek > 0 ? "open" : "squint";
    cat.mood = mood;
  };

  const poseBugs = () => {
    for (const { walker: w, bug, holder, marks } of bugs) {
      holder.visible = w.state !== "out";
      // A quick swell, then gone, under the burst.
      const swell = w.state === "pop" ? w.scale * (1 + (1 - w.scale) * 1.6) : w.scale;
      holder.scale.setScalar(BUG * Math.max(0.0001, swell));
      // Tilted to show their faces, and lifted so the far side stays clear of the bricks.
      holder.position.set(w.x + w.shiver, w.y, WALL.front + 0.13);
      holder.rotation.x = Math.PI / 2 - 0.3;
      holder.rotation.y = w.heading + w.spin;
      const jolt = w.mode === "freeze" && w.state === "in" ? clamp((w.style.freeze - w.clock) / 0.07, 0, 1) : 0;
      marks.visible = jolt > 0;
      marks.scale.setScalar(Math.max(0.001, jolt));
      marks.position.set(w.x + Math.cos(w.heading) * 0.2, w.y + Math.sin(w.heading) * 0.2 + 0.34, WALL.front + 0.5);
      bug.pose({ stride: w.stride, fear: w.fear, reach: clamp(w.speed / 2.4, 0, 1), hop: w.hop, feel: -0.35, blink: w.fear < 0.2 && w.blink < 0.1 });
    }
  };

  const spot = { x: 99, y: 0, r: SIGHT };
  const tip = new Vector3();
  return {
    resize(width, height) {
      const w = FRAME.x1 - FRAME.x0, h = FRAME.y1 - FRAME.y0;
      const aspect = width / height;
      const half = Math.tan((camera.fov * Math.PI) / 360);
      const distance = Math.max(h / 2 / half, w / 2 / half / aspect) + 0.9;
      camera.aspect = aspect;
      const x = (FRAME.x0 + FRAME.x1) / 2, y = (FRAME.y0 + FRAME.y1) / 2;
      camera.position.set(x, y + Math.sin(TILT) * distance, Math.cos(TILT) * distance);
      camera.lookAt(x, y, 0);
      // A tight depth range is what keeps thin ink from flickering.
      camera.near = distance - 7;
      camera.far = distance + 5;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const scale = Math.min(height / 1.15, width / 1.5);
      kit.measure(camera, height, clamp(scale / 150, 1.7, 5), clamp(scale / 115, 2, 6.5));
    },
    frame(dt) {
      pointer.idle += dt;
      if (!reduced) {
        time += dt;
        twitch -= dt;
        if (twitch < 0) [twitch, twitchSide] = [2 + Math.random() * 3.5, Math.random() < 0.5 ? 0 : 1];
        peek -= dt;
        if (peek < 0) peek = 5 + Math.random() * 5;
      }
      if (!reduced || pointer.seen) {
        chooseMark(dt);
        look(dt);
      }
      // A bug is found when the barrel has arrived on it. Until then nobody has noticed anything.
      spot.x = 99;
      if (byHand || (reduced && pointer.seen)) {
        if (missBy(mark.x, mark.y) < FOUND) {
          spot.x = mark.x;
          spot.y = mark.y - 0.08;
        }
      } else if (hunt.prey) {
        hunt.seen = missBy(hunt.prey.x, hunt.prey.y + 0.08) < FOUND * 0.6 ? hunt.seen + dt : 0;
        if (hunt.seen > 0.25) {
          spot.x = hunt.prey.x - 0.2;
          spot.y = hunt.prey.y;
        }
      }
      joy -= dt;
      swarm.update(dt, spot, reduced);
      spark = damp(spark, swarm.startled && !reduced ? 1 : 0, 7, dt);
      poseBugs();
      poseCat();
      star.rotation.z = Math.sin(time * 0.9) * 0.22;
      star.scale.setScalar(1 + Math.sin(time * 2.3) * 0.09);
      small.rotation.z = -Math.sin(time * 0.7) * 0.3;
      small.scale.setScalar(0.62 + Math.sin(time * 1.9 + 1) * 0.08);
      burst.update(dt, 1);
      gl.render(scene, camera);
      probe(() => ({
        dt,
        lane: [[lane.x0, lane.y1], [lane.x1, lane.y1], [lane.x1, lane.y0], [lane.x0 + lane.slant * (lane.y1 - lane.y0), lane.y0]].map(([x, y]) => {
          tip.set(x, y + 0.08, WALL.front + 0.2).project(camera);
          const r = element.getBoundingClientRect();
          return [r.left + ((tip.x + 1) / 2) * r.width, r.top + ((1 - tip.y) / 2) * r.height];
        }),
        bugs: swarm.walkers.map((w) => ({ x: w.x, y: w.y, a: w.heading + w.spin, mode: w.mode, speed: w.speed, on: w.state !== "out", st: w.state, s: w.scale, fresh: w.scale < 0.05 })),
        scope: [pose.yaw, pose.pitch],
        aim: [aim.yaw, aim.pitch], byHand,
        miss: swarm.walkers.map((w) => (w.state === "in" ? missBy(w.x, w.y + 0.08) : 9)),
        line: [[0, 0, 0], [2.3, 0, 0]].map(([x, y, z]) => {
          const r = element.getBoundingClientRect();
          cat.scope.localToWorld(tip.set(x, y, z)).project(camera);
          return [r.left + ((tip.x + 1) / 2) * r.width, r.top + ((1 - tip.y) / 2) * r.height];
        }),
        head: [pose.headYaw, pose.headPitch],
        scopeLow: cat.scope.localToWorld(tip.set(2.4, 0, 0)).y - 0.56,
        // The paw against the scope: its matrix, then how far the bend moves any part of the paw.
        paw: cat.gripCheck(),
        screen: swarm.walkers.map((w) => {
          tip.set(w.x, w.y + 0.08, WALL.front + 0.2).project(camera);
          const r = element.getBoundingClientRect();
          return [r.left + ((tip.x + 1) / 2) * r.width, r.top + ((1 - tip.y) / 2) * r.height];
        }),
      }));
    },
    busy: () => burst.busy || joy > 0 || swarm.busy || pointer.idle < 1.6,
    dispose() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      element.removeEventListener("click", onTap);
      scene.clear();
    },
  };
}
