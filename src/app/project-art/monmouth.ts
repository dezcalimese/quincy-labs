// Draws the Monmouth jellyfish as a function of time. No state is kept between frames.
const { sin, cos, PI, hypot, min, max, abs, sqrt } = Math,
  T = PI * 2;
type Point = [number, number];
type TracedArm = [points: Point[], rootHalfWidth: number, tipHalfWidth: number, suckerSide: number];
type Pose = {
  bell: Point[];
  tilt: number;
  mid: Point;
  spots: [number, number, number, number, number][];
  eyes: Point[];
  eye: [number, number, number];
  brow: Point[];
  mouth: Point;
  back: TracedArm[];
  front: TracedArm[];
};
/* Poses traced from the original art, in its 1448 x 1086 pixel space.
   arm = [points, root half-width, tip half-width, sucker side (1, -1, 0 none, 2 both)] */
const BIG: Pose = {
  bell: [
    [575, 517],
    [540, 518],
    [503, 500],
    [479, 465],
    [474, 425],
    [492, 383],
    [530, 342],
    [590, 303],
    [660, 277],
    [740, 265],
    [820, 272],
    [900, 300],
    [965, 345],
    [1015, 400],
    [1045, 465],
    [1055, 530],
    [1045, 585],
    [1018, 620],
    [980, 632],
    [940, 622],
    [905, 604],
    [860, 602],
    [800, 590],
    [740, 571],
    [680, 545],
    [640, 525],
    [605, 513],
  ],
  tilt: 0.29,
  mid: [765, 440],
  spots: [
    [705, 326, 27, 18, -0.3],
    [838, 308, 38, 20, 0.35],
    [862, 325, 26, 17, 0.35],
    [904, 390, 25, 30, -0.5],
    [752, 357, 10, 9, 0],
    [766, 384, 9, 8, 0],
    [839, 419, 13, 14, 0],
    [947, 447, 11, 14, -0.3],
    [972, 465, 5, 6, 0],
  ],
  eyes: [
    [677, 482],
    [846, 531],
  ],
  eye: [12, 23, 0.16],
  brow: [
    [695, 424],
    [862, 474],
  ],
  mouth: [754, 526],
  back: [
    [
      [
        [650, 535],
        [600, 570],
        [548, 588],
        [508, 574],
      ],
      15,
      11,
      0,
    ],
    [
      [
        [880, 600],
        [915, 655],
        [955, 690],
        [992, 706],
      ],
      16,
      9,
      0,
    ],
    [
      [
        [930, 690],
        [990, 745],
        [1050, 760],
        [1092, 728],
        [1096, 686],
        [1062, 668],
      ],
      24,
      10,
      1,
    ],
  ],
  front: [
    [
      [
        [620, 650],
        [560, 715],
        [522, 775],
        [506, 835],
        [522, 885],
        [575, 898],
      ],
      37,
      11,
      2,
    ],
    [
      [
        [925, 620],
        [962, 710],
        [990, 775],
        [985, 845],
        [935, 890],
        [880, 898],
        [846, 922],
      ],
      37,
      12,
      -1,
    ],
    [
      [
        [640, 550],
        [618, 625],
        [560, 680],
        [485, 692],
        [418, 662],
        [394, 615],
        [410, 570],
        [452, 552],
      ],
      37,
      13,
      -1,
    ],
    [
      [
        [722, 570],
        [708, 650],
        [668, 712],
        [628, 762],
        [618, 812],
        [638, 852],
      ],
      36,
      13,
      -1,
    ],
    [
      [
        [836, 595],
        [856, 690],
        [838, 770],
        [772, 815],
        [722, 862],
        [704, 920],
        [722, 968],
        [764, 968],
      ],
      42,
      12,
      2,
    ],
  ],
};
const TR: Pose = {
  bell: [
    [1150, 209],
    [1126, 202],
    [1113, 182],
    [1113, 155],
    [1127, 128],
    [1162, 105],
    [1215, 97],
    [1275, 106],
    [1330, 138],
    [1368, 185],
    [1384, 235],
    [1378, 287],
    [1350, 313],
    [1318, 306],
    [1270, 295],
    [1220, 272],
    [1182, 242],
    [1165, 217],
  ],
  tilt: 0.45,
  mid: [1250, 200],
  spots: [
    [1180, 115, 11, 5, 0],
    [1185, 136, 12, 8, 0],
    [1232, 121, 20, 13, 0.3],
    [1246, 125, 15, 12, 0.2],
    [1256, 162, 9, 8, 0],
    [1296, 162, 4, 4, 0],
    [1322, 152, 17, 18, 0.7],
    [1334, 170, 11, 12, 0.5],
    [1332, 213, 9, 11, 0],
    [1355, 219, 5, 9, 0],
    [1296, 197, 5, 5, 0],
  ],
  eyes: [
    [1195, 231],
    [1285, 270],
  ],
  eye: [8, 15, 0.3],
  brow: [
    [1208, 196],
    [1303, 238],
  ],
  mouth: [1238, 262],
  back: [
    [
      [
        [1300, 300],
        [1312, 335],
        [1322, 362],
        [1306, 376],
      ],
      11,
      6,
      0,
    ],
    [
      [
        [1262, 285],
        [1272, 330],
        [1290, 362],
        [1300, 372],
      ],
      13,
      6,
      0,
    ],
  ],
  front: [
    [
      [
        [1165, 215],
        [1122, 255],
        [1075, 262],
        [1046, 240],
        [1050, 212],
        [1070, 203],
      ],
      15,
      7,
      -1,
    ],
    [
      [
        [1185, 245],
        [1125, 285],
        [1066, 305],
        [1038, 342],
        [1052, 380],
      ],
      17,
      7,
      1,
    ],
    [
      [
        [1205, 262],
        [1178, 325],
        [1138, 365],
        [1124, 408],
        [1152, 436],
      ],
      18,
      7,
      1,
    ],
    [
      [
        [1238, 275],
        [1216, 342],
        [1250, 385],
        [1283, 422],
        [1264, 468],
      ],
      19,
      8,
      1,
    ],
  ],
};
const TL: Pose = {
  bell: [
    [165, 291],
    [140, 300],
    [110, 294],
    [94, 270],
    [92, 238],
    [102, 198],
    [126, 157],
    [164, 121],
    [212, 100],
    [265, 94],
    [320, 104],
    [360, 130],
    [380, 163],
    [376, 194],
    [345, 208],
    [312, 235],
    [265, 262],
    [215, 280],
  ],
  tilt: -0.42,
  mid: [235, 195],
  spots: [
    [208, 124, 18, 13, -0.4],
    [224, 116, 16, 11, -0.4],
    [285, 113, 10, 7, 0.2],
    [270, 140, 9, 8, 0],
    [166, 174, 12, 19, 0.3],
    [194, 155, 5, 5, 0],
    [137, 195, 6, 9, 0.3],
    [113, 221, 4, 7, 0.2],
  ],
  eyes: [
    [209, 238],
    [295, 201],
  ],
  eye: [8, 15, -0.28],
  brow: [
    [198, 210],
    [287, 176],
  ],
  mouth: [262, 236],
  back: [
    [
      [
        [330, 205],
        [355, 230],
        [382, 236],
      ],
      10,
      6,
      0,
    ],
    [
      [
        [200, 275],
        [176, 325],
        [154, 352],
        [172, 376],
      ],
      11,
      6,
      0,
    ],
  ],
  front: [
    [
      [
        [312, 215],
        [375, 262],
        [428, 263],
        [457, 288],
        [452, 328],
      ],
      16,
      7,
      1,
    ],
    [
      [
        [230, 265],
        [206, 335],
        [214, 385],
        [250, 400],
      ],
      16,
      7,
      1,
    ],
    [
      [
        [265, 250],
        [255, 312],
        [288, 340],
        [322, 374],
      ],
      16,
      7,
      1,
    ],
    [
      [
        [298, 235],
        [342, 300],
        [382, 345],
        [390, 395],
        [362, 434],
      ],
      19,
      8,
      -1,
    ],
  ],
};
const BUBBLES = [
  [746, 122, 31],
  [706, 183, 18],
  [734, 218, 12],
  [1362, 464, 32],
  [1316, 518, 18],
  [339, 476, 18],
  [362, 520, 14],
  [160, 653, 32],
  [208, 689, 15],
  [232, 717, 9],
  [1218, 642, 25],
  [1204, 682, 10],
  [1176, 702, 13],
  [982, 942, 18],
  [950, 978, 11],
  [798, 1008, 26],
  [766, 1048, 11],
];
// Smooth curve through the traced points.
const spline = (P: Point[], n: number, loop = false) => {
  const L = P.length,
    at = (i: number) => (loop ? P[(i + L) % L] : P[max(0, min(L - 1, i))]),
    o: Point[] = [],
    S = loop ? L : L - 1;
  for (let j = 0; j <= n; j++) {
    const q = min(S - 1e-6, (j / n) * S),
      i = q | 0,
      f = q - i,
      [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    o.push(
      [0, 1].map(
        (k) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * f +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f),
      ) as Point,
    );
  }
  return o;
};
const NA = 44;
type Arm = { root: Point; step: Point[]; total: number; w0: number; w1: number; side: number; hook: number };
type Body = Omit<Pose, 'back' | 'front'> & { curve: Point[]; back: Arm[]; front: Arm[] };
function prepare(J: Pose, big: boolean): Body {
  const arm = ([traced, w0, w1, side]: TracedArm, hidden: boolean): Arm => {
    // Start each arm inside the bell, so that its flat root stays hidden.
    const [q0, q1] = traced,
      ext = hidden ? (big ? 46 : 24) / hypot(q1[0] - q0[0], q1[1] - q0[1]) : 0;
    const points: Point[] = ext ? [[q0[0] - (q1[0] - q0[0]) * ext, q0[1] - (q1[1] - q0[1]) * ext], ...traced] : traced;
    const c = spline(points, NA * 6),
      d = [0];
    for (let i = 1; i < c.length; i++) d.push(d[i - 1] + hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    const total = d[d.length - 1],
      p: Point[] = [];
    for (let j = 0, i = 0; j <= NA; j++) {
      while (i < d.length - 1 && d[i] < (total * j) / NA) i++;
      p.push(c[i]);
    }
    const step = p.slice(1).map((q, i): Point => [q[0] - p[i][0], q[1] - p[i][1]]);
    // Hook the tip the same way that the arm already bends.
    const A = step[(NA * 0.6) | 0],
      Z = step[NA - 1],
      hook = (A[0] * Z[1] - A[1] * Z[0] < 0 ? -1 : 1) * (side ? 1.7 : 0.5);
    return { root: p[0], step, total, w0: w0 * (big ? 1.22 : 1.4), w1: w1 * (big ? 1.05 : 1), side, hook };
  };
  // The first front arm of the large jellyfish starts behind another arm, not in the bell.
  return {
    ...J,
    curve: spline(J.bell, 110, true),
    back: J.back.map((a) => arm(a, true)),
    front: J.front.map((a, k) => arm(a, !(big && k === 0))),
  };
}
const LARGE = prepare(BIG, true),
  LEFT = prepare(TL, false),
  RIGHT = prepare(TR, false);

export function drawMonmouth(g: CanvasRenderingContext2D, t: number) {
  const BG = '#0d0f13',
    INK = '#f4f5f3',
    TEAL = '#5fd6cf';
  g.fillStyle = BG;
  g.fillRect(-400, -300, 800, 600);
  g.save();
  g.scale(0.535, 0.535);
  g.translate(-742, -565);
  g.lineCap = g.lineJoin = 'round';
  const trace = (p: Point[], close = false) => {
    g.beginPath();
    p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
    if (close) g.closePath();
  };
  const line = (p: Point[], w: number, c = INK) => {
    trace(p);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  };
  const oval = (x: number, y: number, a: number, b: number, r: number, f: string) => {
    g.beginPath();
    g.ellipse(x, y, a, b, r, 0, T);
    g.fillStyle = f;
    g.fill();
  };
  const cast: [Body, number, number, number, boolean][] = [
    [LEFT, 0, 0, 1.1, false],
    [RIGHT, 0, 0, 2.6, true],
    [LEFT, -3, 640, 4.2, true],
    [RIGHT, 4, 634, 5.4, false],
    [LARGE, 0, 0, 0, false],
  ];
  const actors = cast.map(([J, x, y, p, happy], i) => ({
    J,
    p,
    happy,
    dx: x + (i < 4 ? 6 : 4) * sin(t * 0.42 + p),
    dy: y + (i < 4 ? 9 : 11) * sin(t * 0.6 + p),
    rot: 0.035 * sin(t * 0.45 + p),
  }));
  for (const [i, a] of actors.slice(0, 4).entries()) {
    const A = [a.J.mid[0] + a.dx, a.J.mid[1] + a.dy],
      B = [765, 500],
      C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + (i < 2 ? -90 : 90)];
    const q = (u: number) => [0, 1].map((k) => (1 - u) ** 2 * A[k] + 2 * u * (1 - u) * C[k] + u * u * B[k]) as Point;
    g.setLineDash([2, 13]);
    line(
      Array.from({ length: 31 }, (_, k) => q(k / 30)),
      2.6,
      '#5fd6cf80',
    );
    g.setLineDash([]);
    for (let k = 0; k < 2; k++) {
      const u = (t * 0.13 + i * 0.23 + k * 0.5) % 1,
        p = q(i % 2 ? 1 - u : u);
      oval(...p, 14, 14, 0, '#5fd6cf30');
      oval(...p, 5, 5, 0, TEAL);
    }
  }
  BUBBLES.forEach(([x, y, r], i) => {
    const Y = ((((y - t * (20 + r * 0.4) + 40) % 1180) + 1180) % 1180) - 40,
      X = x + 7 * sin(t * 0.9 + i * 0.6);
    oval(X, Y, r + 2.5, r + 2.5, 0, INK);
    oval(X, Y, r - 3, r - 3, 0, BG);
    g.beginPath();
    g.arc(X, Y, r * 0.62, -1, 0.5);
    g.strokeStyle = INK;
    g.lineWidth = max(1.5, r * 0.09);
    g.stroke();
  });
  for (const { J, p, happy, dx, dy, rot } of actors) {
    const big = J === LARGE,
      ol = big ? 6.5 : 5,
      beat = sin(t * 1.5 + p);
    g.save();
    g.translate(J.mid[0] + dx, J.mid[1] + dy);
    g.rotate(rot);
    g.translate(-J.mid[0], -J.mid[1]);
    // Bend each traced arm: add a travelling wave to its heading, then walk along it.
    const pose = (a: Arm, k: number) => {
      let [x, y] = a.root;
      const m: Point[] = [[x, y]];
      a.step.forEach(([sx, sy], j) => {
        const u = (j + 1) / NA,
          h = u * (0.34 * sin(u * 4.2 - t * 1.5 + k * 1.7 + p) + 0.1 * sin(t * 0.8 + k)) + a.hook * max(0, (u - 0.8) / 0.2) ** 1.4,
          c = cos(h),
          s = sin(h);
        x += sx * c - sy * s;
        y += sx * s + sy * c;
        m.push([x, y]);
      });
      const n = m.map((_, j): Point => {
        const b = m[max(0, j - 1)],
          c = m[min(NA, j + 1)],
          d = hypot(c[0] - b[0], c[1] - b[1]) || 1;
        return [-(c[1] - b[1]) / d, (c[0] - b[0]) / d];
      });
      const w = m.map((_, j) => {
        const u = j / NA;
        return a.w1 + (a.w0 - a.w1) * (1 - u ** 1.25) * (1 - 0.18 * max(0, 1 - u * 5));
      });
      const edge = (s: number, q = 1) => m.map((c, j): Point => [c[0] + s * n[j][0] * w[j] * q, c[1] + s * n[j][1] * w[j] * q]);
      return { a, k, m, n, w, edge };
    };
    const back = J.back.map((a, k) => pose(a, k + 5)),
      front = J.front.map(pose);
    const paint = ({ a, k, m, n, w, edge }: ReturnType<typeof pose>) => {
      const body = [...edge(1), ...edge(-1).reverse()],
        tip = m[NA],
        r = w[NA];
      const suckers: [number, number, number, number, number][] = [];
      for (const s of a.side === 2 ? [1, -1] : a.side ? [a.side] : []) {
        let run = 0,
          next = a.w0 * (s === a.side ? 0.9 : 1.4);
        for (let j = 1; j < NA - 2; j++) {
          run += a.total / NA;
          if (run < next) continue;
          const q = (big ? 19.5 : 10) * (1 - (0.45 * j) / NA);
          suckers.push([
            m[j][0] + s * n[j][0] * (w[j] - q * 0.5),
            m[j][1] + s * n[j][1] * (w[j] - q * 0.5),
            q,
            Math.atan2(-n[j][0], n[j][1]),
            j,
          ]);
          next = run + q * (big ? 2.02 : 2.1);
        }
      }
      // White silhouette, then dark body, so the outline goes around the suckers too.
      trace(body, true);
      g.fillStyle = g.strokeStyle = INK;
      g.lineWidth = ol * 2;
      g.stroke();
      g.fill();
      oval(...tip, r + ol, r + ol, 0, INK);
      for (const [x, y, q, h] of suckers) oval(x, y, q + ol * 0.8, q * 0.8 + ol * 0.8, h, INK);
      trace(body, true);
      g.fillStyle = BG;
      g.fill();
      oval(...tip, r, r, 0, BG);
      // Ink hatching at the root and along the plain edge.
      const plain = a.side === 1 ? -1 : 1;
      for (let q = 0; q < (big ? 8 : 4); q++)
        line(edge(1 - q * (big ? 0.27 : 0.55), 0.86).slice(3, 9 + ((q * 5) % 7) + (big ? 4 : 3)), big ? 1.5 : 1.2);
      if (a.side !== 2 && a.side)
        for (let q = 0; q < 2; q++) line(edge(plain, 0.74 - q * 0.2).slice(13 + q * 4, 25 + q * 3), big ? 1.7 : 1.1);
      const lit = ((t * 0.32 + k * 0.27 + p) % 1.7) * NA;
      for (const [x, y, q, h, j] of suckers) {
        oval(x, y, q + ol * 0.45, q * 0.8 + ol * 0.45, h, INK);
        oval(x, y, q * 0.88, q * 0.68, h, BG);
        oval(x, y, q * 0.4, q * 0.3, h, abs(lit - j) < 3 ? TEAL : INK);
      }
    };
    // White webbing between the arm roots.
    const web = [...front, ...back.filter((b) => !big || b.k < 7)]
      .map((f) => f.m[(NA * (big ? 0.4 : 0.42)) | 0])
      .sort((a, b) => a[0] - b[0]);
    const [L, R]: Point[] = big
      ? [
          [585, 515],
          [930, 615],
        ]
      : J === RIGHT
        ? [
            [1160, 215],
            [1330, 305],
          ]
        : [
            [170, 288],
            [345, 210],
          ];
    trace([L]);
    let last = L;
    for (const q of [...web, R]) {
      g.quadraticCurveTo((last[0] + q[0]) / 2, (last[1] + q[1]) / 2 - (big ? 16 : 8), ...q);
      last = q;
    }
    g.closePath();
    g.fillStyle = INK;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = ol;
    g.stroke();
    back.forEach(paint);
    front.forEach(paint);
    // Bell pulse, along its own axis.
    g.translate(...J.mid);
    g.rotate(J.tilt);
    g.scale(1 + 0.022 * beat, 1 - 0.034 * beat);
    g.rotate(-J.tilt);
    g.translate(-J.mid[0], -J.mid[1]);
    trace(J.curve, true);
    g.fillStyle = BG;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = ol * 1.25;
    g.stroke();
    // Hatching follows the side of the bell, drawn inside the outline.
    const C = J.curve,
      cx = J.mid[0],
      cy = J.mid[1],
      at = (j: number, s: number): Point => {
        const q = C[(j + C.length) % C.length];
        return [cx + (q[0] - cx) * s, cy + (q[1] - cy) * s];
      };
    const E = C.length - 1,
      per = E / J.bell.length,
      iL = J === LARGE ? 3.4 : J === RIGHT ? 2.6 : 3.6,
      iR = J === LARGE ? 15.6 : J === RIGHT ? 10.6 : 12.2;
    const breathe = 1.5 * sin(t * 0.5 + p);
    for (const [side, c] of [
      [1, iL],
      [-1, iR],
    ])
      for (let k = 0; k < (big ? 17 : 9); k++) {
        const s = 0.965 - k * (big ? 0.0185 : 0.032),
          mid = c * per + side * (-1 + k * 0.1),
          len = (big ? [15, 7, 11, 5, 9, 13, 6][k % 7] : [9, 5, 7][k % 3]) * (1 - k * 0.025);
        const seg: Point[] = [];
        for (let j = -len; j <= len * 0.8; j += 1) seg.push(at(Math.round(mid + j * side + breathe), s));
        line(seg, (k % 6 === 0 ? 2.6 : 1.35) * (big ? 1 : 0.8));
      }
    // Textured spots.
    for (const [x, y, a, b, r] of J.spots) oval(x, y, a, b, r, '#e6e8e6');
    for (const [x, y, a, b, r] of J.spots)
      if (a > (big ? 12 : 10)) {
        g.save();
        g.translate(x, y);
        g.rotate(r);
        for (let i = 0; i < b * 1.1; i++) {
          const v = ((i * 7.3) % (b * 1.7)) - b * 0.85,
            h = a * 0.85 * sqrt(max(0, 1 - (v * v) / b / b)),
            o = ((i * 11.7) % (h * 1.2 + 1)) - h * 0.8;
          line(
            [
              [o, v],
              [o + a * 0.35, v - 1.5],
            ],
            1,
            '#0d0f1388',
          );
        }
        g.restore();
      }
    // Face.
    const blink = (t + p * 1.9) % 4.8 < 0.15 ? 0.08 : 1,
      [ew, eh, er] = J.eye,
      k = big ? 1 : 0.62;
    g.strokeStyle = INK;
    g.lineWidth = big ? 4 : 3;
    for (const [x, y] of J.eyes)
      if (happy) {
        g.beginPath();
        g.arc(x, y + 4, 11, PI * 1.12 + J.tilt, PI * 1.88 + J.tilt);
        g.stroke();
      } else oval(x, y, ew, eh * blink, er, INK);
    g.lineWidth = big ? 2.6 : 1.8;
    for (const [x, y] of J.brow) {
      g.beginPath();
      g.arc(x, y + 6 * k, 11 * k, PI * 1.2 + J.tilt * 0.6, PI * 1.8 + J.tilt * 0.6);
      g.stroke();
    }
    g.save();
    g.translate(...J.mouth);
    g.rotate(J.tilt * 0.7);
    g.lineWidth = big ? 3.6 : 2.4;
    g.beginPath();
    if (happy) g.arc(0, -4, 7, 0.4, PI - 0.4);
    else if (big) {
      g.moveTo(-7, 6);
      g.lineTo(0, -4);
      g.lineTo(7, 6);
    } else {
      g.moveTo(-6, -3);
      g.lineTo(6, -3);
      g.lineTo(1, 6);
      g.closePath();
    }
    g.stroke();
    g.restore();
    g.restore();
  }
  g.restore();
}
