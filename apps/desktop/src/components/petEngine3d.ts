export interface Pet3DPalette {
  id: string;
  label: string;
  top: string;
  mid?: string;
  bottom: string;
  rim: string;
  visorFill: string;
  visorStroke: string;
  eyeColor: string;
  catchlight: string;
  animated?: boolean;
  cycleHues?: [string, string, string];
}

export interface Pet3DFrameState {
  shape: string;
  palette: Pet3DPalette;
  mood: string;
  time: number;
  yaw: number;
  pitch: number;
  roll: number;
  squash: number;
  jumpOffset: number;
  blink: number;
  hoverScale: number;
}

function parseHexColor(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r || 120, g || 140, b || 220];
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [Number.isNaN(r) ? 90 : r, Number.isNaN(g) ? 120 : g, Number.isNaN(b) ? 200 : b];
}

function lerpColor(a: string, b: string, t: number): string {
  const [r1, g1, b1] = parseHexColor(a);
  const [r2, g2, b2] = parseHexColor(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function rgba(hex: string, alpha: number): string {
  if (!hex.startsWith('#')) return hex;
  const [r, g, b] = parseHexColor(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface ProjPt {
  x: number;
  y: number;
  z: number;
  scale: number;
}

function project3D(
  vx: number,
  vy: number,
  vz: number,
  yaw: number,
  pitch: number,
  roll: number,
  R: number,
): ProjPt {
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const x1 = vx * cr - vy * sr;
  const y1 = vx * sr + vy * cr;
  const z1 = vz;

  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x2 = x1 * cy + z1 * sy;
  const y2 = y1;
  const z2 = -x1 * sy + z1 * cy;

  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const x3 = x2;
  const y3 = y2 * cp - z2 * sp;
  const z3 = y2 * sp + z2 * cp;

  const persp = 1 / Math.max(0.48, 1 - z3 * 0.22);
  return {
    x: x3 * R * persp,
    y: y3 * R * persp,
    z: z3,
    scale: persp,
  };
}

function traceShapeSilhouette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  shape: string,
  yaw: number,
  t: number,
) {
  ctx.beginPath();
  switch (shape) {
    case 'orb':
    case 'spiral':
      ctx.arc(cx, cy, R * 0.92, 0, Math.PI * 2);
      break;
    case 'pebble':
      ctx.ellipse(cx, cy, R * 1.0, R * 0.84, 0, 0, Math.PI * 2);
      break;
    case 'capsule':
      ctx.roundRect(cx - R * 0.78, cy - R * 0.98, R * 1.56, R * 1.96, R * 0.78);
      break;
    case 'robot':
      ctx.roundRect(cx - R * 0.90, cy - R * 0.82, R * 1.80, R * 1.64, R * 0.36);
      break;
    case 'dome':
      ctx.moveTo(cx - R * 0.90, cy + R * 0.32);
      ctx.bezierCurveTo(cx - R * 0.90, cy - R * 0.56, cx - R * 0.50, cy - R * 0.92, cx, cy - R * 0.92);
      ctx.bezierCurveTo(cx + R * 0.50, cy - R * 0.92, cx + R * 0.90, cy - R * 0.56, cx + R * 0.90, cy + R * 0.32);
      ctx.lineTo(cx + R * 0.90, cy + R * 0.62);
      ctx.quadraticCurveTo(cx + R * 0.90, cy + R * 0.88, cx + R * 0.56, cy + R * 0.88);
      ctx.lineTo(cx - R * 0.56, cy + R * 0.88);
      ctx.quadraticCurveTo(cx - R * 0.90, cy + R * 0.88, cx - R * 0.90, cy + R * 0.62);
      ctx.closePath();
      break;
    case 'gem': {
      const pts = [
        [0, -0.96],
        [0.86, -0.52],
        [0.92, 0.38],
        [0, 0.96],
        [-0.92, 0.38],
        [-0.86, -0.52],
      ];
      pts.forEach(([px, py], i) => {
        const sx = cx + px * R;
        const sy = cy + py * R;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      break;
    }
    case 'crystal':
    case 'hexagon': {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - (shape === 'crystal' ? Math.PI / 2 : 0);
        const rx = shape === 'hexagon' ? R * 0.96 : R * 0.88;
        const ry = shape === 'hexagon' ? R * 0.86 : R * 0.98;
        const px = cx + Math.cos(a) * rx;
        const py = cy + Math.sin(a) * ry;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case 'prism': {
      const pts = [
        [0, -0.96],
        [0.94, -0.18],
        [0.62, 0.90],
        [-0.62, 0.90],
        [-0.94, -0.18],
      ];
      pts.forEach(([px, py], i) => {
        const sx = cx + px * R;
        const sy = cy + py * R;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      break;
    }
    case 'shield':
      ctx.moveTo(cx - R * 0.84, cy - R * 0.72);
      ctx.quadraticCurveTo(cx, cy - R * 0.92, cx + R * 0.84, cy - R * 0.72);
      ctx.lineTo(cx + R * 0.84, cy + R * 0.08);
      ctx.quadraticCurveTo(cx + R * 0.74, cy + R * 0.72, cx, cy + R * 0.96);
      ctx.quadraticCurveTo(cx - R * 0.74, cy + R * 0.72, cx - R * 0.84, cy + R * 0.08);
      ctx.closePath();
      break;
    case 'teardrop':
      ctx.moveTo(cx, cy - R * 0.96);
      ctx.bezierCurveTo(cx + R * 0.78, cy - R * 0.36, cx + R * 0.96, cy + R * 0.24, cx + R * 0.82, cy + R * 0.62);
      ctx.bezierCurveTo(cx + R * 0.60, cy + R * 1.0, cx - R * 0.60, cy + R * 1.0, cx - R * 0.82, cy + R * 0.62);
      ctx.bezierCurveTo(cx - R * 0.96, cy + R * 0.24, cx - R * 0.78, cy - R * 0.36, cx, cy - R * 0.96);
      ctx.closePath();
      break;
    case 'star':
      ctx.moveTo(cx, cy - R * 0.98);
      ctx.quadraticCurveTo(cx + R * 0.26, cy - R * 0.26, cx + R * 0.98, cy);
      ctx.quadraticCurveTo(cx + R * 0.26, cy + R * 0.26, cx, cy + R * 0.98);
      ctx.quadraticCurveTo(cx - R * 0.26, cy + R * 0.26, cx - R * 0.98, cy);
      ctx.quadraticCurveTo(cx - R * 0.26, cy - R * 0.26, cx, cy - R * 0.98);
      ctx.closePath();
      break;
    case 'clover': {
      const r0 = R * 0.56;
      const d = R * 0.40;
      ctx.arc(cx, cy - d, r0, 0, Math.PI * 2);
      ctx.arc(cx + d, cy, r0, 0, Math.PI * 2);
      ctx.arc(cx, cy + d, r0, 0, Math.PI * 2);
      ctx.arc(cx - d, cy, r0, 0, Math.PI * 2);
      break;
    }
    case 'cloud':
      ctx.arc(cx - R * 0.44, cy + R * 0.10, R * 0.48, 0, Math.PI * 2);
      ctx.arc(cx + R * 0.44, cy + R * 0.10, R * 0.48, 0, Math.PI * 2);
      ctx.arc(cx, cy - R * 0.26, R * 0.58, 0, Math.PI * 2);
      ctx.roundRect(cx - R * 0.72, cy - R * 0.04, R * 1.44, R * 0.68, R * 0.32);
      break;
    case 'fox':
      ctx.ellipse(cx + yaw * R * 0.06, cy + R * 0.04, R * 0.92, R * 0.82, 0, 0, Math.PI * 2);
      break;
    case 'ghost': {
      const wave = Math.sin(t * 4.5) * R * 0.08;
      ctx.arc(cx, cy - R * 0.16, R * 0.84, Math.PI, 0);
      ctx.lineTo(cx + R * 0.84, cy + R * 0.72 + wave);
      ctx.quadraticCurveTo(cx + R * 0.42, cy + R * 0.96 - wave, cx, cy + R * 0.70 + wave);
      ctx.quadraticCurveTo(cx - R * 0.42, cy + R * 0.96 - wave, cx - R * 0.84, cy + R * 0.72 + wave);
      ctx.closePath();
      break;
    }
    case 'crown':
      ctx.roundRect(cx - R * 0.92, cy - R * 0.70, R * 1.84, R * 1.54, R * 0.56);
      break;
    default:
      ctx.roundRect(cx - R * 0.92, cy - R * 0.88, R * 1.84, R * 1.76, R * 0.62);
      break;
  }
}

interface Appendage {
  kind: 'spark' | 'ear' | 'tail' | 'bunnyEar' | 'pod' | 'antenna' | 'beak' | 'horn' | 'crown';
  x: number;
  y: number;
  z: number;
  scale?: number;
  angle?: number;
  w?: number;
  h?: number;
  color: string;
  inner?: string;
}

function buildAppendages(shape: string, st: Pet3DFrameState): Appendage[] {
  const t = st.time;
  const mood = st.mood;
  const pal = st.palette;
  const sway = Math.sin(t * 2.8) * 0.10;
  const bob = mood === 'working' ? Math.sin(t * 7.2) * 0.05 : Math.sin(t * 2.4) * 0.025;
  const items: Appendage[] = [];

  const sparkColor =
    mood === 'waiting'
      ? '#fbbf24'
      : mood === 'error'
        ? '#f87171'
        : mood === 'happy'
          ? '#34d399'
          : pal.animated && pal.cycleHues
            ? pal.cycleHues[0]
            : pal.eyeColor === '#15161A'
              ? '#38bdf8'
              : pal.top;

  for (let i = 0; i < 3; i++) {
    const ang = t * (1.15 + i * 0.3) + i * 2.094;
    items.push({
      kind: 'spark',
      x: Math.cos(ang) * 1.24,
      y: Math.sin(ang * 1.35 + i) * 0.42,
      z: Math.sin(ang) * 1.15,
      scale: 0.068 - i * 0.01,
      color: sparkColor,
    });
  }

  if (shape === 'fox') {
    items.push(
      { kind: 'ear', x: -0.58, y: -0.82, z: 0.05, angle: -0.34, w: 0.34, h: 0.60, color: pal.mid || pal.top, inner: pal.top },
      { kind: 'ear', x: 0.58, y: -0.82, z: 0.05, angle: 0.34, w: 0.34, h: 0.60, color: pal.mid || pal.top, inner: pal.top },
      { kind: 'tail', x: -1.02, y: 0.18 + bob, z: -0.38, angle: -0.58 - sway, w: 0.24, h: 0.56, color: pal.bottom, inner: '#fff7ed' },
      { kind: 'tail', x: 1.02, y: 0.18 + bob, z: -0.38, angle: 0.58 + sway, w: 0.24, h: 0.56, color: pal.bottom, inner: '#fff7ed' },
    );
  } else if (shape === 'cat') {
    items.push(
      { kind: 'ear', x: -0.54, y: -0.80, z: 0.06, angle: -0.30, w: 0.30, h: 0.50, color: pal.top, inner: '#fda4af' },
      { kind: 'ear', x: 0.54, y: -0.80, z: 0.06, angle: 0.30, w: 0.30, h: 0.50, color: pal.top, inner: '#fda4af' },
      { kind: 'pod', x: -0.96, y: 0.08, z: 0.15, scale: 0.10, color: pal.eyeColor },
      { kind: 'pod', x: 0.96, y: 0.08, z: 0.15, scale: 0.10, color: pal.eyeColor },
    );
  } else if (shape === 'bunny') {
    items.push(
      { kind: 'bunnyEar', x: -0.34, y: -0.94, z: 0.0, angle: -0.14 + sway * 0.5, w: 0.19, h: 0.60, color: pal.top, inner: '#f472b6' },
      { kind: 'bunnyEar', x: 0.34, y: -0.90, z: 0.04, angle: 0.32 - sway * 0.6, w: 0.19, h: 0.58, color: pal.top, inner: '#f472b6' },
    );
  } else if (shape === 'owl') {
    items.push(
      { kind: 'ear', x: -0.56, y: -0.78, z: 0.08, angle: -0.56, w: 0.24, h: 0.36, color: pal.top, inner: pal.bottom },
      { kind: 'ear', x: 0.56, y: -0.78, z: 0.08, angle: 0.56, w: 0.24, h: 0.36, color: pal.top, inner: pal.bottom },
      { kind: 'beak', x: 0.0, y: 0.28, z: 0.96, color: '#fbbf24' },
    );
  } else if (shape === 'robot') {
    const led =
      mood === 'error'
        ? '#f87171'
        : mood === 'happy'
          ? '#34d399'
          : mood === 'waiting'
            ? '#fbbf24'
            : '#38bdf8';
    items.push(
      { kind: 'pod', x: -0.98, y: 0.0, z: 0.04, scale: 0.16, color: pal.mid || pal.top, inner: led },
      { kind: 'pod', x: 0.98, y: 0.0, z: 0.04, scale: 0.16, color: pal.mid || pal.top, inner: led },
      { kind: 'antenna', x: 0.0, y: -1.16 + sway * 0.15, z: 0.0, scale: 0.11, color: led },
    );
  } else if (shape === 'dragon') {
    items.push(
      { kind: 'horn', x: -0.52, y: -0.90, z: -0.06, angle: -0.48, w: 0.22, h: 0.60, color: '#fb7185', inner: pal.top },
      { kind: 'horn', x: 0.52, y: -0.90, z: -0.06, angle: 0.48, w: 0.22, h: 0.60, color: '#fb7185', inner: pal.top },
      { kind: 'tail', x: -1.04, y: -0.02 + bob, z: -0.22, angle: -0.82, w: 0.16, h: 0.42, color: pal.top, inner: '#ffffff' },
      { kind: 'tail', x: 1.04, y: -0.02 + bob, z: -0.22, angle: 0.82, w: 0.16, h: 0.42, color: pal.top, inner: '#ffffff' },
    );
  } else if (shape === 'alien') {
    items.push(
      { kind: 'antenna', x: -0.42, y: -1.08 + sway * 0.25, z: 0.06, scale: 0.11, color: pal.top },
      { kind: 'antenna', x: 0.42, y: -1.08 - sway * 0.25, z: 0.06, scale: 0.11, color: pal.mid || pal.top },
    );
  } else if (shape === 'crown') {
    items.push({ kind: 'crown', x: 0.0, y: -1.08 + bob * 0.7, z: 0.06, angle: t * 0.8, color: '#fbbf24' });
  }

  return items;
}

function drawAppendage(ctx: CanvasRenderingContext2D, item: Appendage, cx: number, cy: number, st: Pet3DFrameState, R: number) {
  const p = project3D(item.x, item.y, item.z, st.yaw, st.pitch, st.roll, R);
  const px = cx + p.x;
  const py = cy + p.y;
  const sc = p.scale;

  ctx.save();
  ctx.globalAlpha = Math.max(0.45, Math.min(1, 0.78 + p.z * 0.24));

  switch (item.kind) {
    case 'spark': {
      const r = (item.scale || 0.06) * R * sc;
      const g = ctx.createRadialGradient(px, py, 0, px, py, r * 2.2);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.45, item.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'ear':
    case 'horn': {
      ctx.translate(px, py);
      ctx.rotate((item.angle || 0) + st.yaw * 0.18);
      const w = (item.w || 0.3) * R * sc;
      const h = (item.h || 0.5) * R * sc;
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.56);
      ctx.quadraticCurveTo(w * 0.6, h * 0.12, w * 0.44, h * 0.48);
      ctx.quadraticCurveTo(0, h * 0.34, -w * 0.44, h * 0.48);
      ctx.quadraticCurveTo(-w * 0.6, h * 0.12, 0, -h * 0.56);
      ctx.fill();
      if (item.inner) {
        ctx.fillStyle = item.inner;
        ctx.globalAlpha *= 0.68;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.32);
        ctx.lineTo(w * 0.24, h * 0.28);
        ctx.lineTo(-w * 0.24, h * 0.28);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'bunnyEar': {
      ctx.translate(px, py);
      ctx.rotate(item.angle || 0);
      const w = (item.w || 0.2) * R * sc;
      const h = (item.h || 0.56) * R * sc;
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, w, h * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      if (item.inner) {
        ctx.fillStyle = item.inner;
        ctx.globalAlpha *= 0.55;
        ctx.beginPath();
        ctx.ellipse(0, R * 0.04, w * 0.48, h * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'tail': {
      ctx.translate(px, py);
      ctx.rotate(item.angle || 0);
      const rx = (item.w || 0.22) * R * sc;
      const ry = (item.h || 0.48) * R * sc;
      const grad = ctx.createLinearGradient(0, -ry, 0, ry);
      grad.addColorStop(0, item.inner || '#ffffff');
      grad.addColorStop(0.55, item.color);
      grad.addColorStop(1, item.color);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'pod': {
      const pr = (item.scale || 0.14) * R * sc;
      ctx.fillStyle = item.color;
      ctx.strokeStyle = item.inner || 'rgba(255,255,255,0.45)';
      ctx.lineWidth = Math.max(1.2, pr * 0.18);
      ctx.beginPath();
      ctx.roundRect(px - pr * 0.55, py - pr * 0.85, pr * 1.1, pr * 1.7, pr * 0.45);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'antenna': {
      const ar = (item.scale || 0.10) * R * sc;
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.lineWidth = Math.max(1.4, R * 0.055);
      ctx.beginPath();
      ctx.moveTo(cx + item.x * R * 0.45, cy - R * 0.74);
      ctx.lineTo(px, py);
      ctx.stroke();
      const g = ctx.createRadialGradient(px - ar * 0.25, py - ar * 0.25, 0, px, py, ar * 1.6);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.55, item.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, ar * 1.45, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'beak': {
      const br = R * 0.16 * sc;
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.moveTo(px - br * 0.9, py - br * 0.35);
      ctx.lineTo(px + br * 0.9, py - br * 0.35);
      ctx.lineTo(px, py + br * 0.9);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'crown': {
      const cw = R * 0.78 * sc;
      const ch = R * 0.44 * sc;
      const bobY = Math.sin(st.time * 2.2) * R * 0.04;
      const g = ctx.createLinearGradient(px - cw, py - ch, px + cw, py + ch * 0.4);
      g.addColorStop(0, '#fde047');
      g.addColorStop(0.55, '#f59e0b');
      g.addColorStop(1, '#b45309');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(px - cw, py + bobY);
      ctx.lineTo(px - cw * 0.85, py - ch + bobY);
      ctx.lineTo(px - cw * 0.34, py - ch * 0.36 + bobY);
      ctx.lineTo(px, py - ch * 1.18 + bobY);
      ctx.lineTo(px + cw * 0.34, py - ch * 0.36 + bobY);
      ctx.lineTo(px + cw * 0.85, py - ch + bobY);
      ctx.lineTo(px + cw, py + bobY);
      ctx.closePath();
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

export function drawPet3DFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  st: Pet3DFrameState,
) {
  ctx.clearRect(0, 0, width, height);

  const cx = width * 0.5;
  const baseRadius = Math.min(width, height) * 0.31 * st.hoverScale;
  const floatAmp = st.mood === 'working' ? baseRadius * 0.08 : st.mood === 'sleeping' ? baseRadius * 0.025 : baseRadius * 0.055;
  const floatFreq = st.mood === 'working' ? 6.4 : st.mood === 'thinking' ? 3.2 : 2.1;
  const floatY = Math.sin(st.time * floatFreq) * floatAmp + st.jumpOffset;
  const cy = height * 0.52 + floatY;

  const pal = st.palette;
  let topCol = pal.top;
  let midCol = pal.mid || pal.top;
  let botCol = pal.bottom;

  if (pal.animated && pal.cycleHues) {
    const phase = (Math.sin(st.time * 1.5) + 1) * 0.5;
    topCol = lerpColor(pal.cycleHues[0], pal.cycleHues[1], phase);
    midCol = lerpColor(pal.cycleHues[1], pal.cycleHues[2], phase);
    botCol = lerpColor(pal.cycleHues[2], pal.cycleHues[0], phase);
  }

  // Subtle ambient halo (only when working/thinking/listening/happy/waiting/error)
  if (st.mood !== 'idle' || st.hoverScale > 1.01) {
    const auraColor =
      st.mood === 'error'
        ? 'rgba(248, 113, 113, 0.30)'
        : st.mood === 'waiting'
          ? 'rgba(251, 191, 36, 0.30)'
          : st.mood === 'happy'
            ? 'rgba(52, 211, 153, 0.32)'
            : rgba(topCol.startsWith('#') ? topCol : pal.top, 0.26);
    const halo = ctx.createRadialGradient(cx, cy, baseRadius * 0.2, cx, cy, baseRadius * 1.6);
    halo.addColorStop(0, auraColor);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, baseRadius * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground soft drop-shadow
  const shadowRx = Math.max(8, baseRadius * (0.74 - floatY / (baseRadius * 4.5)));
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.beginPath();
  ctx.ellipse(cx, height * 0.89, shadowRx, Math.max(2.5, baseRadius * 0.14), 0, 0, Math.PI * 2);
  ctx.fill();

  // Back orbital arc (for orb / spiral)
  if (st.shape === 'orb' || st.shape === 'spiral') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.34 + st.roll * 0.6);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = Math.max(1.5, baseRadius * 0.08);
    ctx.beginPath();
    ctx.ellipse(0, 0, baseRadius * 1.28, baseRadius * 0.40, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const appendages = buildAppendages(st.shape, st);
  const backApps = appendages.filter((a) => project3D(a.x, a.y, a.z, st.yaw, st.pitch, st.roll, baseRadius).z < 0);
  const frontApps = appendages.filter((a) => project3D(a.x, a.y, a.z, st.yaw, st.pitch, st.roll, baseRadius).z >= 0);

  for (const app of backApps) {
    drawAppendage(ctx, app, cx, cy, st, baseRadius);
  }

  // Main 3D sculpted mesh with directional key specular + subsurface + rim bounce lighting
  const sx = 1 + st.squash * 0.15;
  const sy = 1 - st.squash * 0.18;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(st.roll * 0.35);
  ctx.scale(sx, sy);
  ctx.translate(-cx, -cy);

  ctx.save();
  traceShapeSilhouette(ctx, cx, cy, baseRadius, st.shape, st.yaw, st.time);
  const bodyGrad = ctx.createLinearGradient(
    cx - baseRadius * 0.72,
    cy - baseRadius * 0.92,
    cx + baseRadius * 0.76,
    cy + baseRadius * 0.96,
  );
  bodyGrad.addColorStop(0, topCol);
  bodyGrad.addColorStop(0.52, midCol);
  bodyGrad.addColorStop(1, botCol);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.clip();

  // Key-light radial specular bulge shifted slightly by 3D yaw & pitch
  const lightX = cx - baseRadius * 0.34 + st.yaw * baseRadius * 0.30;
  const lightY = cy - baseRadius * 0.42 + st.pitch * baseRadius * 0.25;
  const spec = ctx.createRadialGradient(lightX, lightY, baseRadius * 0.05, lightX, lightY, baseRadius * 1.05);
  spec.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
  spec.addColorStop(0.35, 'rgba(255, 255, 255, 0.14)');
  spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = spec;
  ctx.fillRect(cx - baseRadius * 1.4, cy - baseRadius * 1.4, baseRadius * 2.8, baseRadius * 2.8);

  // Ambient occlusion + lower rim bounce
  const aoGrad = ctx.createRadialGradient(
    cx + baseRadius * 0.28,
    cy + baseRadius * 0.44,
    baseRadius * 0.18,
    cx,
    cy,
    baseRadius * 1.15,
  );
  aoGrad.addColorStop(0, 'rgba(2, 6, 23, 0.30)');
  aoGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = aoGrad;
  ctx.fillRect(cx - baseRadius * 1.4, cy - baseRadius * 1.4, baseRadius * 2.8, baseRadius * 2.8);

  // Visor & Face projected with subtle 3D parallax
  const faceX = cx + st.yaw * baseRadius * 0.34;
  const faceY = cy + (st.shape === 'teardrop' ? baseRadius * 0.14 : -baseRadius * 0.02) + st.pitch * baseRadius * 0.24;

  const isAnimalOrSoft =
    st.shape === 'fox' ||
    st.shape === 'cat' ||
    st.shape === 'bunny' ||
    st.shape === 'owl' ||
    st.shape === 'ghost' ||
    st.shape === 'cloud' ||
    st.shape === 'dragon';

  if (!isAnimalOrSoft) {
    const vw = baseRadius * 1.24;
    const vh = baseRadius * 0.56;
    ctx.fillStyle = pal.visorFill;
    ctx.strokeStyle = pal.visorStroke;
    ctx.lineWidth = Math.max(1, baseRadius * 0.035);
    ctx.beginPath();
    ctx.roundRect(faceX - vw * 0.5, faceY - vh * 0.5, vw, vh, vh * 0.5);
    ctx.fill();
    ctx.stroke();

    // Glossy visor scan highlight when working/thinking
    if (st.mood === 'working' || st.mood === 'thinking') {
      const scanPos = ((st.time * 1.4) % 1) * vw - vw * 0.5;
      const scanGrad = ctx.createLinearGradient(faceX + scanPos - 14, 0, faceX + scanPos + 14, 0);
      scanGrad.addColorStop(0, 'rgba(96, 165, 250, 0)');
      scanGrad.addColorStop(0.5, 'rgba(147, 197, 253, 0.38)');
      scanGrad.addColorStop(1, 'rgba(96, 165, 250, 0)');
      ctx.fillStyle = scanGrad;
      ctx.beginPath();
      ctx.roundRect(faceX - vw * 0.5, faceY - vh * 0.5, vw, vh, vh * 0.5);
      ctx.fill();
    }
  } else {
    // Rosy 3D cheek blush for Fox / Cat / Bunny / Dragon
    ctx.fillStyle = 'rgba(251, 113, 133, 0.34)';
    ctx.beginPath();
    ctx.ellipse(faceX - baseRadius * 0.42, faceY + baseRadius * 0.16, baseRadius * 0.12, baseRadius * 0.06, 0, 0, Math.PI * 2);
    ctx.ellipse(faceX + baseRadius * 0.42, faceY + baseRadius * 0.16, baseRadius * 0.12, baseRadius * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive Eyes
  const eyeDist = baseRadius * 0.28;
  const eyeR = Math.max(2.2, baseRadius * 0.115);
  const gazeX = st.yaw * baseRadius * 0.09;
  const gazeY = st.pitch * baseRadius * 0.07;

  const drawOneEye = (ex: number, ey: number, isRight: boolean) => {
    if (st.mood === 'sleeping') {
      ctx.strokeStyle = pal.eyeColor;
      ctx.lineWidth = Math.max(1.5, eyeR * 0.42);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, ey, eyeR * 0.85, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      return;
    }
    if (st.mood === 'happy') {
      ctx.strokeStyle = pal.eyeColor;
      ctx.lineWidth = Math.max(1.6, eyeR * 0.46);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, ey + eyeR * 0.2, eyeR * 0.9, 1.12 * Math.PI, 1.88 * Math.PI);
      ctx.stroke();
      return;
    }
    if (st.mood === 'error') {
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = Math.max(1.6, eyeR * 0.42);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - eyeR * 0.65, ey - eyeR * 0.65);
      ctx.lineTo(ex + eyeR * 0.65, ey + eyeR * 0.65);
      ctx.moveTo(ex + eyeR * 0.65, ey - eyeR * 0.65);
      ctx.lineTo(ex - eyeR * 0.65, ey + eyeR * 0.65);
      ctx.stroke();
      return;
    }

    const blinkSquish = Math.max(0.12, 1 - st.blink * 0.88);
    ctx.fillStyle = pal.eyeColor;
    ctx.beginPath();
    ctx.ellipse(
      ex + gazeX,
      ey + gazeY,
      eyeR * (st.mood === 'listening' ? 1.12 : 1.0),
      eyeR * 1.18 * blinkSquish,
      isRight ? -st.yaw * 0.12 : st.yaw * 0.12,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    if (blinkSquish > 0.45 && eyeR >= 2.8) {
      ctx.fillStyle = pal.catchlight;
      ctx.beginPath();
      ctx.arc(ex + gazeX - eyeR * 0.28, ey + gazeY - eyeR * 0.34, eyeR * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  drawOneEye(faceX - eyeDist, faceY, false);
  drawOneEye(faceX + eyeDist, faceY, true);

  // Small cute mouth / thinking dots
  if (st.mood === 'happy' || st.mood === 'idle') {
    ctx.strokeStyle = pal.eyeColor;
    ctx.globalAlpha = 0.82;
    ctx.lineWidth = Math.max(1.2, baseRadius * 0.042);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(faceX, faceY + baseRadius * 0.21, baseRadius * 0.11, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (st.mood === 'thinking') {
    for (let d = 0; d < 3; d++) {
      const pulse = 0.45 + 0.55 * Math.max(0, Math.sin(st.time * 5.2 - d * 0.9));
      ctx.fillStyle = `rgba(96, 165, 250, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(faceX + (d - 1) * baseRadius * 0.14, faceY + baseRadius * 0.27, Math.max(1.4, baseRadius * 0.048), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore(); // end body clip

  // Outer 3D rim edge stroke
  traceShapeSilhouette(ctx, cx, cy, baseRadius, st.shape, st.yaw, st.time);
  ctx.strokeStyle = st.mood === 'error' ? 'rgba(248, 113, 113, 0.9)' : pal.rim;
  ctx.lineWidth = Math.max(1.2, baseRadius * 0.048);
  ctx.stroke();

  ctx.restore(); // end roll/squash

  // Front appendages
  for (const app of frontApps) {
    drawAppendage(ctx, app, cx, cy, st, baseRadius);
  }

  // Front orbital arc for orb / spiral
  if (st.shape === 'orb' || st.shape === 'spiral') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.34 + st.roll * 0.6);
    const ringGrad = ctx.createLinearGradient(-baseRadius * 1.28, 0, baseRadius * 1.28, 0);
    ringGrad.addColorStop(0, topCol);
    ringGrad.addColorStop(0.5, '#ffffff');
    ringGrad.addColorStop(1, botCol);
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = Math.max(1.8, baseRadius * 0.09);
    ctx.beginPath();
    ctx.ellipse(0, 0, baseRadius * 1.28, baseRadius * 0.40, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }
}
