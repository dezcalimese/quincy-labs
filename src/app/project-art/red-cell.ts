// Draws the Red Cell Systems mark as a function of time. The cells are small 3D surfaces
// with engraved shading: each line gets thicker as its part of the surface turns from the light.
const { sin, cos, PI, hypot, min, max, abs, sqrt } = Math,
  T = PI * 2;
type Vec = [number, number, number];
type Surface = [position: Vec, normal: Vec];
const FLOW = '#1b7f8a38',
  DOT = '#1b7f8a99',
  RED = '#d92b34',
  FILL = '#d92b34',
  INK = '#34060b',
  RIM = '#ffffff',
  EDGE = '#34060b';

export function drawRedCell(g: CanvasRenderingContext2D, t: number) {
  g.clearRect(-400, -300, 800, 600); // The page supplies the pale blue background.
  // Plasma flow behind the cells.
  for (let j = 0; j < 13; j++) {
    const f = (x: number) => -270 + j * 45 + 20 * sin(x * 0.009 + j * 0.45 - t * 0.3) + 9 * sin(x * 0.021 - t * 0.22);
    g.beginPath();
    for (let x = -400; x <= 400; x += 16) g.lineTo(x, f(x));
    g.strokeStyle = FLOW;
    g.lineWidth = 1;
    g.stroke();
    for (let k = 0; k < 3; k++) {
      const x = ((t * (22 + ((j * 7) % 13)) + k * 277 + j * 151) % 820) - 410;
      g.beginPath();
      g.arc(x, f(x), 2.6, 0, T);
      g.fillStyle = (j + k) % 3 ? DOT : RED;
      g.fill();
    }
  }
  const la = -2.2 + 0.5 * sin(t * 0.4),
    light = [0.62 * cos(la), 0.62 * sin(la), 0.785];
  const turnBy = (rx: number, ry: number, rz: number) => {
    const a = cos(rx),
      b = sin(rx),
      c = cos(ry),
      d = sin(ry),
      e = cos(rz),
      f = sin(rz);
    return ([x, y, z]: Vec): Vec => {
      const y1 = y * a - z * b,
        z1 = y * b + z * a,
        x2 = x * c + z1 * d,
        z2 = -x * d + z1 * c;
      return [x2 * e - y1 * f, x2 * f + y1 * e, z2];
    };
  };
  // Engraving: line width follows the light on each part of the surface.
  function engrave(rows: Surface[][], cx: number, cy: number, lo: number) {
    const B = Array.from({ length: 9 }, () => new Path2D());
    for (const row of rows)
      for (let i = 1; i < row.length; i++) {
        const [p, n] = row[i],
          [q] = row[i - 1];
        if (n[2] < 0.03) continue;
        const shade = 1 - max(0, n[0] * light[0] + n[1] * light[1] + n[2] * light[2]),
          b = min(8, ((shade - lo) * 13) | 0);
        if (shade < lo) continue;
        B[b].moveTo(cx + q[0], cy + q[1]);
        B[b].lineTo(cx + p[0], cy + p[1]);
      }
    g.strokeStyle = INK;
    B.forEach((p, b) => {
      g.lineWidth = 0.45 + b * 0.27;
      g.stroke(p);
    });
  }
  const unit = ([x, y, z]: Vec): Vec => {
    const d = hypot(x, y, z) || 1;
    return [x / d, y / d, z / d];
  };
  function round(cx: number, cy: number, R: number, p: number) {
    const rot = turnBy(-0.62 + 0.3 * sin(t * 0.42 + p), 0.42 + 0.34 * cos(t * 0.36 + p), t * 0.12 + p);
    const h = (r: number) => 0.62 * sqrt(max(0, 1 - r * r)) * (0.207 + 2.003 * r * r - 1.123 * r ** 4) * 1.15;
    const pts: Vec[] = [],
      rows: Surface[][] = [],
      spokes: Surface[][] = [];
    for (let k = 1; k <= 44; k++) {
      const e = (k / 45) * PI,
        r = sin(e),
        sg = e < PI / 2 ? 1 : -1,
        z = sg * h(r),
        d = 0.004,
        r2 = sin(e + d),
        z2 = (e + d < PI / 2 ? 1 : -1) * h(r2),
        tr = r2 - r,
        tz = z2 - z,
        row: Surface[] = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * T,
          P = rot([r * cos(a) * R, r * sin(a) * R, z * R]),
          N = rot(unit([-tz * cos(a), -tz * sin(a), tr]));
        row.push([P, N]);
        if (k > 10 && k < 35 && !(i % 2)) pts.push(P);
      }
      rows.push(row);
    }
    for (let i = 0; i < 72; i++) spokes.push(rows.map((r) => r[i]));
    // Outline is the convex hull of the projected rim.
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = (a: Vec[]) => {
      const o: Vec[] = [];
      for (const p of a) {
        while (o.length > 1) {
          const m = o[o.length - 2],
            n = o[o.length - 1];
          if ((n[0] - m[0]) * (p[1] - m[1]) - (n[1] - m[1]) * (p[0] - m[0]) <= 0) o.pop();
          else break;
        }
        o.push(p);
      }
      o.pop();
      return o;
    };
    const hull = [...half(pts), ...half(pts.slice().reverse())];
    g.beginPath();
    hull.forEach((q) => g.lineTo(cx + q[0], cy + q[1]));
    g.closePath();
    g.lineJoin = 'round';
    g.strokeStyle = EDGE;
    g.lineWidth = 14;
    g.stroke();
    g.strokeStyle = RIM;
    g.lineWidth = 10;
    g.stroke();
    g.fillStyle = FILL;
    g.fill();
    engrave(rows, cx, cy, 0.3);
    engrave(spokes, cx, cy, 0.62);
  }
  function crescent(cx: number, cy: number, R: number, face: number, p: number) {
    const rot = turnBy(0.38 * sin(t * 0.5 + p), 0.42 * sin(t * 0.41 + p * 2), 0.16 * sin(t * 0.33 + p) + (face < 0 ? PI : 0) - 0.12);
    const S = 64,
      rows: Surface[][] = [],
      ring: Surface[][] = [],
      balls: Vec[] = [];
    for (let i = 0; i <= S; i++) {
      const u = (i / S) * 2 - 1,
        a = PI + u * 1.72,
        q = R * 0.4 * (1 - abs(u) ** 1.9) + 1.2,
        c: Vec = [R * 0.66 * cos(a) + R * 0.14, R * 0.82 * sin(a), 0],
        o = [cos(a), sin(a), 0];
      const P = rot(c);
      balls.push([P[0], P[1], q]);
      ring.push(
        Array.from({ length: 41 }, (_, j): Surface => {
          const b = (j / 40) * T,
            N = rot([o[0] * cos(b), o[1] * cos(b), sin(b)]);
          return [[P[0] + N[0] * q, P[1] + N[1] * q, P[2] + N[2] * q], N];
        }),
      );
    }
    for (let j = 0; j < 40; j++) rows.push(ring.map((r) => r[j]));
    const blob = (grow: number, col: string) => {
      g.fillStyle = col;
      g.beginPath();
      for (let i = 0; i < balls.length; i++) {
        const [x, y, q] = balls[i];
        g.moveTo(cx + x + q + grow, cy + y);
        g.arc(cx + x, cy + y, q + grow, 0, T);
      }
      g.fill();
    };
    blob(7, EDGE);
    blob(5, RIM);
    blob(0, FILL);
    engrave(rows, cx, cy, 0.3);
    engrave(ring, cx, cy, 0.6);
  }
  const y = (i: number) => 6 * sin(t * 0.6 + i * 1.6);
  round(-128, -128 + y(0), 108, 0);
  crescent(128, -128 + y(1), 120, 1, 1);
  crescent(-128, 128 + y(2), 120, -1, 2.4);
  round(128, 128 + y(3), 108, 1.2);
}
