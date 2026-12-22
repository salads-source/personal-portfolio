import type { projects } from "@/lib/content";

export type Visual = (typeof projects)[number]["visual"];
type Point = [number, number];

// All four drawings use a 480 × 280 coordinate system, including the enlarged view.
const darkInk = { mint: "#95e6dc", shade: "#489bac", hot: "#d7fb89" };
const lightInk = { mint: "#085e60", shade: "#217d88", hot: "#607d04" };

function pen(ctx: CanvasRenderingContext2D, dark: boolean) {
  const ink = dark ? darkInk : lightInk;
  function line(points: Point[], color = ink.mint, alpha = 1, width = 0.8) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function rect(x: number, y: number, w: number, h: number, color = ink.mint, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function dot(x: number, y: number, radius = 1, color = ink.mint, alpha = 1) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.fill();
  }
  // Erase hidden geometry so the tile background shows through even as it transitions.
  function erasePath() {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1;
    ctx.fill();
    ctx.restore();
  }
  return { ctx, ...ink, line, rect, dot, erasePath };
}
type Pen = ReturnType<typeof pen>;

function storage(p: Pen, t: number, position: number) {
  const { ctx, line, rect, mint, shade, hot, erasePath } = p;
  const gap = 12 + position * 54;
  const iso = (x: number, y: number, z: number): Point => [240 + (x - y) * 5, z + (x + y) * 2.2];
  const corners = (n: number, z: number) => [
    iso(-n, -n, z), iso(n, -n, z), iso(n, n, z), iso(-n, n, z), iso(-n, -n, z)
  ];

  // Draw back to front so compressed layers occlude the traces beneath them.
  for (let layer = 0; layer < 3; layer++) {
    const z = 133 + (1 - layer) * gap;
    const n = 13 - layer * 2;
    const depth = layer === 0 ? 12 : 6;
    for (const side of [-1, 1]) {
      for (let k = 0; k <= n * 2; k++) {
        const x = 240 + side * k * 5;
        const y = z + (n * 2 - k) * 2.2;
        line([[x, y], [x, y + depth]], shade, 0.85, 2);
        if (layer === 0) line([[x, y + depth + 2], [x, y + depth + 7]], mint, 0.8);
      }
    }
    line(corners(n, z + depth), mint, 0.8);
    line(corners(n, z));
    erasePath();
    ctx.save();
    ctx.clip();
    rect(90, z - 60, 300, 120, shade, 0.13);
    for (let y = -n; y <= n; y++) {
      for (let x = -n; x <= n; x++) {
        const accent = layer === 2 ? Math.abs(x) <= 3 && Math.abs(y) <= 3 : (x + 7 * y + layer) % 13 === 0;
        const [u, v] = iso(x, y, z);
        const pulse = (1 + Math.sin(t * 2 + x * 0.38 + y * 0.18)) / 2;
        rect(u - 1.5, v - 1, 3, 2, accent ? hot : shade, 0.38 + 0.55 * pulse);
      }
    }
    for (let i = -n; i <= n; i += 2) {
      line([iso(i, -n, z), iso(i, n, z)], mint, 0.42);
      line([iso(-n, i, z), iso(n, i, z)], mint, 0.42);
    }
    line(corners(n - 1, z), mint, 0.8);
    line(corners(3.5, z), hot);
    ctx.restore();
    if (layer === 2) continue;
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        const [u, v] = iso(x * (n - 2), y * (n - 2), z);
        ctx.setLineDash([1.4, 3]);
        line([[u, v], [u, v - gap]], mint, 0.82);
        ctx.setLineDash([]);
        rect(u - 1.7, v - gap * ((t * 0.36 + x * 0.2 + layer * 0.5 + 1) % 1), 3.4, 3.4, hot);
      }
    }
  }
}

function agents(p: Pen, t: number, position: number) {
  const { ctx, mint, shade, hot, line, rect, dot, erasePath } = p;
  const route = Math.round(position * 4);
  for (let i = 0; i < 5; i++) {
    const y = 40 + i * 50;
    const active = i === route;
    const color = active ? hot : mint;
    // A bundle of tool calls branches out, then converges on a proposed edit.
    for (const side of [-1, 1]) {
      const x = 240 + side * 99;
      for (let j = -4; j <= 4; j++) {
        ctx.beginPath();
        ctx.moveTo(240 + side * 197, 140);
        ctx.bezierCurveTo(x + side * (46 + j * 5), 140, x + side * (62 + j * 5), y + j, x, y + j);
        ctx.bezierCurveTo(x - side * 42, y + j, 240 + side * (77 + 4 * j), 140 + j * 3, 240, 140);
        ctx.strokeStyle = color;
        ctx.globalAlpha = active ? 0.65 : 0.27;
        ctx.lineWidth = 0.65;
        ctx.stroke();
        if (j === 0) {
          ctx.setLineDash([3, 11]);
          ctx.lineDashOffset = side * t * 24;
          ctx.lineWidth = 1.8;
          ctx.globalAlpha = 0.96;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.lineDashOffset = 0;
        }
      }
      ctx.clearRect(x - 9, y - 9, 18, 18);
      line([[x - 9, y - 9], [x + 9, y - 9], [x + 9, y + 9], [x - 9, y + 9], [x - 9, y - 9]], color);
      for (let k = 0; k < 9; k++) rect(x - 5.5 + k % 3 * 4, y - 5.5 + Math.floor(k / 3) * 4, 3, 3, color, active ? 1 : 0.52);
    }
  }
  for (const side of [-1, 1]) {
    const x = 240 + side * 201;
    rect(x - 6, 134, 12, 12, mint);
    line([[x, 110], [x, 170]], mint, 0.55);
  }

  // Meridians and a rotating screen of dots give the central node depth.
  ctx.beginPath();
  ctx.arc(240, 140, 58, 0, Math.PI * 2);
  erasePath();
  ctx.save();
  ctx.translate(240, 140);
  ctx.rotate(-0.35);
  for (let i = -20; i <= 20; i++) {
    const y = i * 2.8;
    const r = Math.sqrt(58 * 58 - y * y);
    for (let j = 0; j < 96; j++) {
      const angle = j * Math.PI / 48 + t * 0.23;
      const z = Math.sin(angle);
      if (z > 0) dot(r * Math.cos(angle), y, 0.95, Math.abs(i) < 3 ? hot : mint, 0.4 + z * 0.55);
    }
  }
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 58 * Math.abs(Math.cos(i * Math.PI / 12 + t * 0.23)), 58, 0, 0, Math.PI * 2);
    ctx.lineWidth = 0.75;
    ctx.strokeStyle = shade;
    ctx.globalAlpha = 0.78;
    ctx.stroke();
  }
  ctx.restore();
}

const glyphs = [
  ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  ["10001", "11001", "11001", "10101", "10011", "10011", "10001"]
];

function verification(p: Pen, t: number, position: number) {
  const { ctx, rect, line, mint, shade, hot } = p;
  const selection = Math.round(position * 2);
  const x = 85 + selection * 42;

  // A sample OCR crop links each source character to its enlarged pixel grid.
  ctx.setLineDash([2, 3]);
  line([[x + 35, 98], [272, 59]], mint, 0.68);
  line([[x + 35, 157], [272, 221]], mint, 0.68);
  ctx.setLineDash([]);
  line([[63, 39], [194, 39], [226, 71], [226, 241], [63, 241], [63, 39]], mint);
  ctx.fillStyle = shade;
  ctx.globalAlpha = 0.09;
  ctx.fill();
  line([[194, 39], [194, 71], [226, 71]], mint);
  for (let i = 0; i < 32; i++) {
    rect(84 + i * 3, 60, i % 3 ? 1 : 2, 17, mint, 0.7);
  }
  for (let row = 0; row < 7; row++) {
    for (let i = 0; i < 40 - row % 3 * 5; i++) {
      rect(84 + i * 3, 175 + row * 7, 1.8, 3, shade, 0.4 + (i * 7 + row) % 5 * 0.13);
    }
  }
  glyphs.forEach((glyph, index) => {
    glyph.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === "1") rect(89 + index * 42 + i * 6, 108 + j * 6, 5, 5, index === selection ? hot : mint);
      }
    });
  });
  line([[x, 98], [x + 35, 98], [x + 35, 157], [x, 157], [x, 98]], hot);
  for (let j = 0; j < 9; j++) {
    for (let i = 0; i < 9; i++) {
      const on = glyphs[selection][j - 1]?.[i - 2] === "1";
      const u = 272 + 18 * i, v = 59 + 18 * j;
      rect(u, v, 17, 17, on ? hot : mint, on ? 0.25 : 0.07);
      for (let k = 0; k < 25; k++) {
        rect(u + 1 + k % 5 * 3.3, v + 1 + Math.floor(k / 5) * 3.3, on ? 2 : 1, on ? 2 : 1, on ? hot : mint, on ? 0.89 : 0.32);
      }
    }
  }
  const scan = 140 + 75 * Math.sin(t * 2);
  line([[260, scan], [445, scan]], mint, 1, 1.4);
  rect(257, scan - 2, 4, 4);
  for (const u of [272, 434]) {
    for (const v of [59, 221]) {
      line([[u, v + (v === 59 ? 12 : -12)], [u, v], [u + (u === 272 ? 12 : -12), v]], mint, 1, 1.4);
    }
  }
}

function dashboard(p: Pen, t: number, position: number) {
  const { dot, line, mint, shade, hot } = p;
  const angle = (position - 0.5) * 1.8 + 0.38;
  const c = Math.cos(angle), s = Math.sin(angle);
  const project = (x: number, z: number, h: number): Point =>
    [240 + x * c - z * s, 190 + (z * c + x * s) * 0.41 - h];
  for (let i = -9; i <= 9; i++) {
    line([project(i * 16, -96, 0), project(i * 16, 96, 0)], shade, 0.42);
    if (Math.abs(i) <= 6) line([project(-144, i * 16, 0), project(144, i * 16, 0)], shade, 0.42);
  }
  for (let z = -96; z <= 96; z += 4) {
    const row: Point[] = [];
    for (let x = -144; x <= 144; x += 4) {
      const ridge = Math.sin(x / 42 + t * 0.55) * 26;
      const peak = Math.exp(-(((x - 28) / 64) ** 2 + ((z + 20 - ridge) / 42) ** 2));
      const h = 24 + 106 * peak + 14 * Math.sin(x / 24 + z / 27 + t * 0.75) + 10 * Math.cos(z / 17);
      const point = project(x, z, h);
      row.push(point);
      const color = h > 92 ? hot : h > 50 ? mint : shade;
      dot(...point, 0.85 + h / 210, color, 0.95);
      if (x % 48 === 0 && z % 48 === 0) line([project(x, z, 0), point], color, 0.5);
    }
    if (z % 12 === 0) line(row, mint, 0.58);
  }
}

const renderers = {
  "log-pipeline": storage,
  "agent-orchestration": agents,
  "kyc-pipeline": verification,
  "data-quality": dashboard
};

export function drawProject(ctx: CanvasRenderingContext2D, type: Visual, dark: boolean, time: number, position: number) {
  ctx.setTransform(ctx.canvas.width / 480, 0, 0, ctx.canvas.height / 280, 0, 0);
  ctx.clearRect(0, 0, 480, 280);
  renderers[type](pen(ctx, dark), time, position);
}
