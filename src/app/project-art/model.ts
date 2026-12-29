// Draws light on top of /silbern.png, in the 500 x 500 pixel space of that image.
type Point = [number, number];
const SIZE = 500;
const LEFT_ARCH: Point[] = [[133, 253], [138, 200], [142, 153], [160, 117], [190, 92], [227, 82], [253, 87], [271, 97]];
const RIGHT_ARCH: Point[] = [[307, 127], [328, 157], [350, 193], [365, 240], [373, 287], [380, 340], [383, 387]];
const OPENINGS: Point[][] = [
  [[204, 223], [274, 253], [274, 264], [204, 235]],
  [[283, 252], [329, 230], [329, 241], [283, 264]],
  [[181, 263], [275, 300], [275, 314], [181, 275]],
  [[290, 297], [348, 273], [348, 287], [290, 309]],
];

const along = (path: Point[], u: number): Point => {
  const q = Math.min(path.length - 1.001, Math.max(0, u) * (path.length - 1));
  const i = Math.floor(q);
  const f = q - i;
  return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f];
};

type Layers = { image: HTMLImageElement; glow: HTMLCanvasElement; light: HTMLCanvasElement };
let layers: Layers | null = null;
let loading = false;

const square = () => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  return canvas;
};

/** Finds the dark gaps between the columns once, so that only the gaps glow. */
function load() {
  if (loading) return;
  loading = true;
  const image = new Image();
  image.onload = () => {
    const glow = square();
    const g = glow.getContext('2d', { willReadFrequently: true });
    if (!g) return;
    g.beginPath();
    for (const shape of OPENINGS) {
      shape.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
    }
    g.clip();
    g.drawImage(image, 0, 0, SIZE, SIZE);
    const pixels = g.getImageData(0, 0, SIZE, SIZE);
    const d = pixels.data;
    for (let i = 0; i < d.length; i += 4) {
      const brightness = (d[i] + d[i + 1] + d[i + 2]) / 3;
      d[i + 3] = d[i + 3] ? Math.max(0, Math.min(255, (150 - brightness) * 3.4)) : 0;
      d[i] = 40;
      d[i + 1] = 222;
      d[i + 2] = 240;
    }
    g.putImageData(pixels, 0, 0);
    layers = { image, glow, light: square() };
  };
  image.src = '/silbern.png';
}

export function drawModel(g: CanvasRenderingContext2D, t: number) {
  g.clearRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE);
  if (!layers) return load();
  const { image, glow, light } = layers;
  const l = light.getContext('2d');
  if (!l) return;

  const spot = (c: CanvasRenderingContext2D, x: number, y: number, r: number, alpha: number) => {
    const shade = c.createRadialGradient(x, y, 0, x, y, r);
    shade.addColorStop(0, `rgba(0, 200, 225, ${alpha})`);
    shade.addColorStop(1, 'rgba(0, 200, 225, 0)');
    c.fillStyle = shade;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  };

  // One pulse: up the left arch, across the gap, then down the right arch.
  const cycle = (t % 7) / 7;
  l.globalCompositeOperation = 'source-over';
  l.clearRect(0, 0, SIZE, SIZE);
  for (let k = 0; k < 16; k++) {
    const u = cycle * 1.25 - k * 0.012;
    const fade = (1 - k / 16) * 0.3;
    if (u > 0 && u < 0.45) spot(l, ...along(LEFT_ARCH, u / 0.45), 24, fade);
    if (u > 0.55 && u < 1) spot(l, ...along(RIGHT_ARCH, (u - 0.55) / 0.45), 24, fade);
  }
  // Keep the light on the stone.
  l.globalCompositeOperation = 'destination-in';
  l.drawImage(image, 0, 0, SIZE, SIZE);

  g.save();
  g.translate(-SIZE / 2, -SIZE / 2);
  g.drawImage(light, 0, 0);
  g.globalAlpha = 0.62 + 0.38 * Math.sin(t * 1.1);
  g.drawImage(glow, 0, 0);
  g.globalAlpha = 1;

  // The pulse crosses the open gap between the arch tips.
  const gap = (cycle * 1.25 - 0.43) / 0.14;
  for (let k = 0; k < 7; k++) {
    const u = gap - k * 0.07;
    if (u <= 0 || u >= 1) continue;
    const x = 271 + 36 * u;
    const y = 97 + 30 * u - 14 * Math.sin(Math.PI * u);
    spot(g, x, y, 9 - k * 0.7, 0.45 * (1 - k / 7));
    if (!k) {
      g.fillStyle = '#00b4cc';
      g.beginPath();
      g.arc(x, y, 1.8, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}
