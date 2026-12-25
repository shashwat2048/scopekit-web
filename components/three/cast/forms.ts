/**
 * Pictures for the particle swarm. Each is drawn flat on a 1000 unit square, then
 * filled with evenly spaced dots. Ink lines are gaps, cut wide enough for the eye.
 */
type Pen = CanvasRenderingContext2D;
export type Form = { draw: (c: Pen) => void; /** Which half a dot belongs to, for the form that splits. */ side?: (x: number, y: number) => number };

const LIME = "#ff0000", GOLD = "#00ff00", CREAM = "#0000ff";

const shape = (c: Pen, color: string | null, path: () => void) => {
  c.save();
  if (color === null) c.globalCompositeOperation = "destination-out";
  c.fillStyle = color ?? "#000";
  c.beginPath();
  path();
  c.fill();
  c.restore();
};
const line = (c: Pen, color: string | null, width: number, path: () => void) => {
  c.save();
  if (color === null) c.globalCompositeOperation = "destination-out";
  c.strokeStyle = color ?? "#000";
  c.lineWidth = width;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  path();
  c.stroke();
  c.restore();
};
const disc = (c: Pen, color: string | null, x: number, y: number, rx: number, ry = rx, turn = 0) =>
  shape(c, color, () => c.ellipse(x, y, rx, ry, turn, 0, 7));
const pad = (c: Pen, color: string | null, x: number, y: number, w: number, h: number, r: number) =>
  shape(c, color, () => c.roundRect(x, y, w, h, r));

/** A gold coin with a cut ring and a star. */
function coin(c: Pen, x: number, y: number, r: number) {
  disc(c, null, x, y, r + 22);
  disc(c, GOLD, x, y, r);
  line(c, null, r * 0.1, () => c.arc(x, y, r * 0.76, 0, 7));
  shape(c, null, () => {
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const k = r * (0.16 + 0.34 * Math.abs(Math.cos(a * 2)) ** 3);
      c.lineTo(x + Math.sin(a) * k, y - Math.cos(a) * k);
    }
  });
}

function bug(c: Pen) {
  for (const s of [-1, 1]) {
    for (const [y0, x1, y1, x2, y2] of [[430, 330, 350, 390, 270], [570, 380, 560, 440, 610], [700, 330, 760, 390, 860]])
      line(c, LIME, 38, () => {
        c.moveTo(500 + s * 200, y0);
        c.lineTo(500 + s * x1, y1);
        c.lineTo(500 + s * x2, y2);
      });
    line(c, CREAM, 24, () => {
      c.moveTo(500 + s * 50, 250);
      c.quadraticCurveTo(500 + s * 70, 130, 500 + s * 160, 90);
    });
    disc(c, GOLD, 500 + s * 170, 80, 36);
  }
  disc(c, null, 500, 600, 292, 332);
  disc(c, LIME, 500, 600, 268, 308);
  disc(c, null, 500, 262, 172, 132);
  disc(c, GOLD, 500, 268, 146, 108);
  for (const s of [-1, 1]) {
    disc(c, null, 500 + s * 88, 238, 88);
    disc(c, CREAM, 500 + s * 88, 238, 70);
    disc(c, null, 500 + s * 88, 216, 32);
    disc(c, null, 500 + s * 130, 500, 52);
    disc(c, null, 500 + s * 145, 650, 58);
    disc(c, null, 500 + s * 95, 790, 42);
  }
  line(c, null, 24, () => {
    c.moveTo(500, 380);
    c.lineTo(500, 905);
  });
}

/** Points down the +x axis at the origin, tip first. */
function pencil(c: Pen, body: string) {
  shape(c, GOLD, () => {
    c.moveTo(0, 0);
    c.lineTo(46, -24);
    c.lineTo(46, 24);
  });
  shape(c, CREAM, () => {
    c.moveTo(58, -30);
    c.lineTo(122, -62);
    c.lineTo(122, 62);
    c.lineTo(58, 30);
  });
  pad(c, body, 136, -64, 178, 38, 4);
  pad(c, body, 136, -18, 178, 36, 4);
  pad(c, body, 136, 26, 178, 38, 4);
  pad(c, GOLD, 326, -64, 26, 128, 4);
  pad(c, CREAM, 364, -64, 62, 128, 26);
}

function writers(c: Pen) {
  coin(c, 500, 500, 150);
  [-0.62, 0.62, Math.PI - 0.62, Math.PI + 0.62].forEach((a, i) => {
    c.save();
    c.translate(500 + Math.cos(a) * 186, 500 + Math.sin(a) * 186);
    c.rotate(a);
    c.scale(1.02, 1.02);
    pencil(c, i % 2 ? CREAM : LIME);
    c.restore();
  });
}

function robot(c: Pen, main: string, trim: string) {
  // Drawn on the left, looking and reaching right.
  line(c, trim, 20, () => {
    c.moveTo(190, 262);
    c.lineTo(190, 196);
  });
  disc(c, GOLD, 190, 170, 32);
  pad(c, main, 60, 270, 262, 214, 62);
  pad(c, null, 104, 322, 200, 112, 40);
  disc(c, trim, 176, 378, 25, 32);
  disc(c, trim, 252, 378, 25, 32);
  pad(c, main, 82, 510, 218, 210, 50);
  disc(c, null, 190, 615, 36);
  disc(c, GOLD, 190, 615, 22);
  pad(c, trim, 96, 742, 78, 76, 28);
  pad(c, trim, 208, 742, 78, 76, 28);
  line(c, null, 88, () => {
    c.moveTo(262, 570);
    c.quadraticCurveTo(330, 620, 366, 540);
  });
  line(c, trim, 48, () => {
    c.moveTo(262, 570);
    c.quadraticCurveTo(330, 620, 362, 538);
  });
  // A hand like an open claw.
  line(c, trim, 34, () => {
    c.moveTo(410, 446);
    c.quadraticCurveTo(340, 452, 362, 516);
    c.quadraticCurveTo(384, 556, 432, 540);
  });
}

function robots(c: Pen) {
  // The pair fills the square better a little larger.
  c.save();
  c.translate(500, 500);
  c.scale(1.12, 1.12);
  c.translate(-500, -490);
  robot(c, LIME, CREAM);
  c.save();
  c.translate(1000, 0);
  c.scale(-1, 1);
  robot(c, CREAM, LIME);
  c.restore();
  coin(c, 500, 480, 88);
  c.restore();
}

function loop(c: Pen) {
  coin(c, 500, 500, 214);
  for (const turn of [0, Math.PI]) {
    c.save();
    c.translate(500, 500);
    c.rotate(turn);
    line(c, turn ? CREAM : LIME, 74, () => c.arc(0, 0, 378, -2.75, -0.62));
    c.rotate(-0.42);
    c.translate(378, 0);
    shape(c, turn ? CREAM : LIME, () => {
      c.moveTo(-118, -66);
      c.lineTo(118, -66);
      c.lineTo(8, 104);
    });
    c.restore();
  }
}

const CRACK = [[560, 60], [470, 250], [560, 380], [430, 540], [540, 680], [450, 950]] as const;
const crackAt = (y: number) => {
  const i = Math.max(1, CRACK.findIndex((p) => p[1] >= y));
  const [ax, ay] = CRACK[i - 1], [bx, by] = CRACK[i] ?? CRACK[CRACK.length - 1];
  return ax + ((bx - ax) * (y - ay)) / (by - ay);
};
function halfway(c: Pen) {
  // Wide on purpose: the gap is the subject.
  for (const s of [-1, 1]) {
    c.save();
    c.beginPath();
    c.translate(s * 62, s * -26);
    c.moveTo(500 + s * 700, -100);
    c.lineTo(CRACK[0][0], -100);
    CRACK.forEach(([x, y]) => c.lineTo(x, y));
    c.lineTo(CRACK[5][0], 1100);
    c.lineTo(500 + s * 700, 1100);
    c.clip();
    disc(c, s < 0 ? GOLD : CREAM, 500, 500, 372);
    line(c, null, 30, () => c.arc(500, 500, 296, 0, 7));
    shape(c, null, () => {
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const k = 88 + 110 * Math.abs(Math.cos(a * 2)) ** 3;
        c.lineTo(500 + Math.sin(a) * k, 500 - Math.cos(a) * k);
      }
    });
    // Trims the slivers that the star would leave along the break.
    line(c, null, 44, () => CRACK.forEach(([x, y]) => c.lineTo(x, y)));
    c.restore();
  }
  for (const [x, y, r] of [[512, 90, 20], [470, 158, 14], [500, 905, 22], [548, 850, 13]]) disc(c, LIME, x, y, r);
}

function kitten(c: Pen) {
  const head = () => {
    c.moveTo(128, 60);
    c.quadraticCurveTo(160, 20, 200, 60);
    c.lineTo(372, 232);
    c.quadraticCurveTo(500, 200, 628, 232);
    c.lineTo(800, 60);
    c.quadraticCurveTo(840, 20, 872, 60);
    c.quadraticCurveTo(920, 260, 908, 470);
    c.bezierCurveTo(950, 640, 860, 850, 500, 856);
    c.bezierCurveTo(140, 850, 50, 640, 92, 470);
    c.quadraticCurveTo(80, 260, 128, 60);
  };
  shape(c, CREAM, head);
  c.save();
  c.beginPath();
  head();
  c.clip();
  // The calico patches, over one ear and round the telescope eye.
  const patch = () => {
    c.moveTo(0, 0);
    c.lineTo(330, 0);
    c.lineTo(372, 232);
    c.bezierCurveTo(490, 236, 500, 330, 430, 356);
    c.bezierCurveTo(340, 396, 330, 430, 284, 470);
    c.bezierCurveTo(230, 520, 130, 500, 0, 520);
  };
  shape(c, null, () => {
    c.save();
    c.translate(16, 16);
    patch();
    c.restore();
  });
  shape(c, GOLD, patch);
  c.restore();
  for (const s of [-1, 1]) {
    const x = (v: number) => 500 + s * v;
    shape(c, null, () => {
      c.moveTo(x(326), 130);
      c.lineTo(x(226), 258);
      c.quadraticCurveTo(x(280), 290, x(356), 372);
      c.quadraticCurveTo(x(366), 240, x(326), 130);
    });
    shape(c, LIME, () => {
      c.moveTo(x(320), 178);
      c.lineTo(x(258), 254);
      c.quadraticCurveTo(x(296), 278, x(338), 326);
      c.quadraticCurveTo(x(344), 246, x(320), 178);
    });
    for (const [y, k] of [[600, -26], [660, 0], [720, 26]])
      line(c, CREAM, 17, () => {
        c.moveTo(x(440), y);
        c.lineTo(x(548), y + k);
      });
    disc(c, null, x(292), 684, 74, 50);
    disc(c, LIME, x(292), 684, 54, 32);
  }
  // One eye squeezed shut, the other behind the glass.
  line(c, null, 38, () => {
    c.moveTo(236, 516);
    c.lineTo(364, 578);
    c.lineTo(230, 620);
  });
  disc(c, null, 676, 548, 150);
  disc(c, GOLD, 676, 548, 128);
  disc(c, null, 676, 548, 94);
  disc(c, CREAM, 642, 512, 26);
  line(c, CREAM, 14, () => c.arc(676, 548, 60, 0.4, 1.5));
  shape(c, null, () => {
    c.moveTo(440, 640);
    c.quadraticCurveTo(500, 620, 560, 640);
    c.quadraticCurveTo(552, 690, 500, 706);
    c.quadraticCurveTo(448, 690, 440, 640);
  });
  line(c, null, 24, () => {
    c.moveTo(500, 690);
    c.lineTo(500, 726);
    c.moveTo(410, 722);
    c.bezierCurveTo(420, 780, 490, 776, 500, 726);
    c.bezierCurveTo(510, 776, 580, 780, 590, 722);
  });
}

export const FORMS: readonly Form[] = [
  { draw: bug },
  { draw: writers },
  { draw: robots },
  { draw: loop },
  { draw: halfway, side: (x, y) => (x > crackAt(y) ? 1 : -1) },
  { draw: kitten },
];

const SIZE = 500;

/** Fills a form with `count` dots. Four numbers each: x, y, z, and colour (plus 4 if it is loose dust). */
export function sampleForm(form: Form, count: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  c.scale(SIZE / 1000, SIZE / 1000);
  form.draw(c);
  const { data } = c.getImageData(0, 0, SIZE, SIZE);
  const colorAt = (x: number, y: number) => {
    const i = (Math.floor(y) * SIZE + Math.floor(x)) * 4;
    if (!(data[i + 3] > 127)) return -1;
    return data[i] > 127 ? 0 : data[i + 1] > 127 ? 1 : 2;
  };
  const lattice = (step: number) => {
    const out: number[] = [];
    let row = 0;
    for (let y = step / 2; y < SIZE; y += step * 0.866, row++)
      for (let x = (row % 2) * (step / 2) + step / 4; x < SIZE; x += step) {
        const color = colorAt(x, y);
        if (color >= 0) out.push(x, y, color);
      }
    return out;
  };
  // Pick the spacing that uses about 95 dots in 100. The rest float around the form.
  let lo = 1, hi = 20;
  let cells: number[] = [];
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    const next = lattice(mid);
    if (next.length / 3 > count * 0.95) lo = mid;
    else {
      hi = mid;
      cells = next;
    }
  }
  const n = cells.length / 3;
  const points = new Float32Array(count * 4);
  // Shuffled, so neighbours in one form come from all over the last one.
  const order = Uint32Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  for (let i = 0; i < count; i++) {
    const at = order[i] * 4;
    if (i < n) {
      const x = cells[i * 3], y = cells[i * 3 + 1];
      const side = form.side?.(x * (1000 / SIZE), y * (1000 / SIZE));
      points.set([(x / SIZE) * 2 - 1, 1 - (y / SIZE) * 2, side ?? (Math.random() - 0.5) * 0.16, cells[i * 3 + 2]], at);
    } else {
      // None at the lower right, where the page puts its text.
      const a = (Math.random() * 1.45 + 0.02) * Math.PI, r = 1.12 + Math.random() ** 1.6 * 0.9;
      points.set([Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.85, (Math.random() - 0.5) * 0.8, 4 + Math.floor(Math.random() * 3)], at);
    }
  }
  return { points, dot: (hi / SIZE) * 2 * 1.06 };
}
