// Kuvat tehtäviin (SVG). Värit tulevat CSS-muuttujista, joten toimivat myös tummassa tilassa.
import { fmt } from './util.js';

const wrap = (w, h, inner, cls = '') =>
  `<svg class="pic ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" role="img" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

const txt = (x, y, s, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" ${extra}>${s}</text>`;

// ---- Pylväsdiagrammi ----
export function barChart(items, title = '') {
  const max = Math.max(...items.map((i) => i.value), 5);
  const top = Math.ceil(max / 2) * 2;
  const W = 60 + items.length * 70;
  const H = 230;
  const x0 = 40;
  const y0 = 180;
  const unit = 150 / top;
  let g = '';
  for (let v = 0; v <= top; v++) {
    const y = y0 - v * unit;
    g += `<line x1="${x0}" y1="${y}" x2="${W - 10}" y2="${y}" class="grid${v % 2 ? ' minor' : ''}"/>`;
    if (v % 2 === 0) g += txt(x0 - 14, y, v, 'class="small"');
  }
  items.forEach((it, i) => {
    const x = x0 + 18 + i * 70;
    const h = it.value * unit;
    g += `<rect x="${x}" y="${y0 - h}" width="36" height="${h}" rx="3" class="bar c${i}"/>`;
    g += txt(x + 18, y0 + 24, it.emoji, 'font-size="24"');
  });
  g += `<line x1="${x0}" y1="${y0}" x2="${W - 10}" y2="${y0}" class="axis"/>`;
  g += `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - top * unit - 6}" class="axis"/>`;
  if (title) g += txt(W / 2, 12, title, 'class="small"');
  return wrap(W, H, g);
}

// ---- Monikulmio, jonka sivuille voi laittaa merkinnät ----
export function polygon(points, sideLabels = [], opts = {}) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const pad = 56;
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  const W = Math.max(...xs) - minX + pad;
  const H = Math.max(...ys) - minY + pad;
  const cx = xs.reduce((a, b) => a + b) / xs.length;
  const cy = ys.reduce((a, b) => a + b) / ys.length;
  const pts = points.map((p) => `${p[0] - minX},${p[1] - minY}`).join(' ');
  let g = `<polygon points="${pts}" class="shape ${opts.fill || ''}"/>`;
  points.forEach((p, i) => {
    const lab = sideLabels[i];
    if (lab == null || lab === '') return;
    const q = points[(i + 1) % points.length];
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    let nx = -(q[1] - p[1]);
    let ny = q[0] - p[0];
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;
    if ((mx - cx) * nx + (my - cy) * ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    const off = 16 + Math.abs(nx) * 20;
    g += txt(mx + nx * off - minX, my + ny * off - minY, lab, 'class="label"');
  });
  if (opts.extra) g += opts.extra(minX, minY);
  return wrap(W, H, g);
}

// Säännöllinen monikulmio
export function regular(n, r = 70, rot = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i * 2 * Math.PI) / n;
    pts.push([100 + r * Math.cos(a), 100 + r * Math.sin(a)]);
  }
  return pts;
}

export function circleShape() {
  return wrap(200, 180, `<circle cx="100" cy="90" r="70" class="shape"/>`);
}

// ---- Palikkatornit ----
export function cubeTowers(heights) {
  const s = 30;
  const W = heights.length * (s + 16) + 20;
  const H = Math.max(...heights) * s + 30;
  let g = '';
  heights.forEach((h, i) => {
    const x = 14 + i * (s + 16);
    for (let j = 0; j < h; j++) {
      const y = H - 14 - (j + 1) * s;
      g += `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="3" class="cube c${i % 6}"/>`;
    }
  });
  g += `<line x1="4" y1="${H - 14}" x2="${W - 4}" y2="${H - 14}" class="axis"/>`;
  return wrap(W, H, g);
}

// ---- Karttaruudukko: sarakkeet A–E, rivit 1–5 alhaalta ylös ----
export const COLS = ['A', 'B', 'C', 'D', 'E'];
export function mapGrid(items, arrow = null) {
  const s = 40;
  const ox = 30;
  const oy = 10;
  const n = 5;
  let g = '';
  for (let c = 0; c < n; c++) {
    for (let r = 0; r < n; r++) {
      g += `<rect x="${ox + c * s}" y="${oy + (n - 1 - r) * s}" width="${s}" height="${s}" class="cell"/>`;
    }
    g += txt(ox + c * s + s / 2, oy + n * s + 14, COLS[c], 'class="small"');
  }
  for (let r = 0; r < n; r++) g += txt(ox - 14, oy + (n - 1 - r) * s + s / 2, r + 1, 'class="small"');
  for (const it of items) {
    g += txt(ox + it.c * s + s / 2, oy + (n - 1 - it.r) * s + s / 2 + 1, it.emoji, 'font-size="26"');
  }
  return wrap(ox + n * s + 10, oy + n * s + 30, g);
}

// ---- Viivain ja jana ----
export function ruler(start, end, max = 15) {
  const u = 26;
  const ox = 16;
  const W = ox * 2 + max * u;
  let g = `<rect x="${ox - 8}" y="44" width="${max * u + 16}" height="46" rx="4" class="ruler"/>`;
  for (let mm = 0; mm <= max * 10; mm++) {
    const x = ox + (mm * u) / 10;
    const h = mm % 10 === 0 ? 16 : mm % 5 === 0 ? 11 : 6;
    g += `<line x1="${x}" y1="44" x2="${x}" y2="${44 + h}" class="tick"/>`;
    if (mm % 10 === 0) g += txt(x, 72, mm / 10, 'class="small"');
  }
  g += `<line x1="${ox + start * u}" y1="24" x2="${ox + end * u}" y2="24" class="segment"/>`;
  g += `<circle cx="${ox + start * u}" cy="24" r="4" class="dot"/><circle cx="${ox + end * u}" cy="24" r="4" class="dot"/>`;
  return wrap(W, 100, g);
}

// ---- Lukusuora ----
export function numberLine(from, to, marker, showFrom = true, showTo = true) {
  const n = to - from;
  const u = 30;
  const ox = 30;
  const W = ox * 2 + n * u;
  let g = `<line x1="${ox - 14}" y1="40" x2="${ox + n * u + 14}" y2="40" class="axis"/>`;
  for (let i = 0; i <= n; i++) {
    const x = ox + i * u;
    const big = i === 0 || i === n;
    g += `<line x1="${x}" y1="${big ? 30 : 34}" x2="${x}" y2="${big ? 50 : 46}" class="tick"/>`;
  }
  g += txt(ox, 68, showFrom ? from : '?', 'class="label"');
  g += txt(ox + n * u, 68, showTo ? to : '?', 'class="label"');
  const mx = ox + (marker - from) * u;
  g += `<path d="M${mx} 30 l-7 -12 h14 z" class="marker"/>`;
  g += txt(mx, 8, marker, 'class="label accent"');
  return wrap(W, 82, g);
}

// ---- Satataulun ikkuna 3×3 ----
export function hundredWindow(center, shown, ask) {
  const s = 56;
  let g = '';
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const v = center + dr * 10 + dc;
      const x = 6 + (dc + 1) * s;
      const y = 6 + (dr + 1) * s;
      const isAsk = v === ask;
      g += `<rect x="${x}" y="${y}" width="${s}" height="${s}" class="cell${isAsk ? ' ask' : ''}"/>`;
      if (isAsk) g += txt(x + s / 2, y + s / 2, '?', 'class="label accent"');
      else if (shown.includes(v)) g += txt(x + s / 2, y + s / 2, v, 'class="label"');
    }
  }
  return wrap(s * 3 + 12, s * 3 + 12, g);
}

// ---- Kulma ----
export function angle(deg, opts = {}) {
  const R = 110;
  const cx = 130;
  const cy = 140;
  const rot = opts.rot ?? 0;
  const a1 = (-rot * Math.PI) / 180;
  const a2 = (-(rot + deg) * Math.PI) / 180;
  const p1 = [cx + R * Math.cos(a1), cy + R * Math.sin(a1)];
  const p2 = [cx + R * Math.cos(a2), cy + R * Math.sin(a2)];
  let g = '';
  if (opts.protractor) {
    g += `<path d="M${cx - 120} ${cy} A120 120 0 0 1 ${cx + 120} ${cy} Z" class="protractor"/>`;
    for (let d = 0; d <= 180; d += 5) {
      const a = (-d * Math.PI) / 180;
      const l = d % 10 === 0 ? (d % 30 === 0 ? 16 : 10) : 5;
      g += `<line x1="${cx + 120 * Math.cos(a)}" y1="${cy + 120 * Math.sin(a)}" x2="${cx + (120 - l) * Math.cos(a)}" y2="${cy + (120 - l) * Math.sin(a)}" class="tick"/>`;
      if (d % 30 === 0) g += txt(cx + 92 * Math.cos(a), cy + 92 * Math.sin(a), d, 'class="tiny"');
    }
  } else {
    const r = 30;
    const large = deg > 180 ? 1 : 0;
    if (deg === 90) {
      const q = 20;
      const u = [Math.cos(a1), Math.sin(a1)];
      const v = [Math.cos(a2), Math.sin(a2)];
      g += `<path d="M${cx + u[0] * q} ${cy + u[1] * q} L${cx + (u[0] + v[0]) * q} ${cy + (u[1] + v[1]) * q} L${cx + v[0] * q} ${cy + v[1] * q}" class="arc"/>`;
    } else {
      g += `<path d="M${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} A${r} ${r} 0 ${large} 0 ${cx + r * Math.cos(a2)} ${cy + r * Math.sin(a2)}" class="arc"/>`;
    }
  }
  g += `<line x1="${cx}" y1="${cy}" x2="${p1[0]}" y2="${p1[1]}" class="ray"/>`;
  g += `<line x1="${cx}" y1="${cy}" x2="${p2[0]}" y2="${p2[1]}" class="ray"/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="4" class="dot"/>`;
  return wrap(260, deg > 180 ? 260 : 160, g);
}

// ---- Ympyrän osat ----
export function circleParts(part) {
  const cx = 110;
  const cy = 100;
  const r = 80;
  let g = `<circle cx="${cx}" cy="${cy}" r="${r}" class="${part === 'kehä' ? 'shape hl-stroke' : 'shape'}"/>`;
  if (part === 'säde') g += `<line x1="${cx}" y1="${cy}" x2="${cx + r * 0.8}" y2="${cy - r * 0.6}" class="ray hl"/>`;
  if (part === 'halkaisija') g += `<line x1="${cx - r * 0.8}" y1="${cy + r * 0.6}" x2="${cx + r * 0.8}" y2="${cy - r * 0.6}" class="ray hl"/>`;
  if (part === 'jänne') g += `<line x1="${cx - r * 0.6}" y1="${cy - r * 0.8}" x2="${cx + r}" y2="${cy}" class="ray hl"/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="${part === 'keskipiste' ? 7 : 3}" class="${part === 'keskipiste' ? 'dot hl-fill' : 'dot'}"/>`;
  return wrap(220, 200, g);
}

// ---- Murtolukukuvat ----
export function fractionPie(n, d) {
  const cx = 90;
  const cy = 90;
  const r = 75;
  let g = '';
  for (let i = 0; i < d; i++) {
    const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / d;
    const a2 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / d;
    const p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
    const p2 = [cx + r * Math.cos(a2), cy + r * Math.sin(a2)];
    const large = a2 - a1 > Math.PI ? 1 : 0;
    const path = d === 1
      ? `M${cx - r} ${cy} A${r} ${r} 0 1 1 ${cx + r} ${cy} A${r} ${r} 0 1 1 ${cx - r} ${cy}`
      : `M${cx} ${cy} L${p1[0]} ${p1[1]} A${r} ${r} 0 ${large} 1 ${p2[0]} ${p2[1]} Z`;
    g += `<path d="${path}" class="piece${i < n ? ' on' : ''}"/>`;
  }
  return wrap(180, 180, g);
}

export function fractionBar(n, d) {
  const W = 300;
  const w = (W - 20) / d;
  let g = '';
  for (let i = 0; i < d; i++) {
    g += `<rect x="${10 + i * w}" y="10" width="${w}" height="50" class="piece${i < n ? ' on' : ''}"/>`;
  }
  return wrap(W, 70, g);
}

// ---- Allekkain laskeminen (HTML-taulukko) ----
export function vertical(op, a, b) {
  const rows = [['', fmt(a)], [op, fmt(b)]];
  return `<table class="vertical"><tr><td></td><td>${rows[0][1]}</td></tr><tr class="opline"><td>${op}</td><td>${rows[1][1]}</td></tr><tr><td></td><td class="ans">?</td></tr></table>`;
}
