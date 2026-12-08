/**
 * Hero intro: a holographic globe inside the photo frame. It spins until India faces
 * front, pings Indore, zooms in, then reveals the photo with a scan line.
 * Plays on every load of a page that has [data-globe-intro]. Skipped for reduced motion.
 * Everything is drawn on one canvas, and the loop stops once the photo is shown.
 */
import { globeDots } from '@/data/globe-dots';

const HOME = { lat: 22.7196, lon: 75.8577 }; // Indore
const NODES = [
  { lat: 51.5, lon: -0.1 }, { lat: 40.7, lon: -74 }, { lat: 1.35, lon: 103.8 }, { lat: 25.2, lon: 55.3 },
  { lat: -33.9, lon: 151.2 }, { lat: 35.7, lon: 139.7 }, { lat: 52.5, lon: 13.4 }, { lat: 37.8, lon: -122.4 },
  { lat: 19.1, lon: 72.9 }, { lat: 12.97, lon: 77.6 }, { lat: -1.3, lon: 36.8 }, { lat: 43.7, lon: -79.4 },
];
const T_SPIN = 3.6, T_ZOOM = 0.9, T_TOTAL = T_SPIN + T_ZOOM; // seconds before the photo reveal
const D2R = Math.PI / 180;

type V3 = [number, number, number];
const toV = (lat: number, lon: number): V3 => {
  const p = lat * D2R, l = lon * D2R;
  return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

let raf = 0;
let timers: number[] = [];

export function stopGlobe() {
  cancelAnimationFrame(raf);
  timers.forEach(clearTimeout);
  timers = [];
}

export function initGlobeIntro() {
  stopGlobe();
  const fig = document.querySelector<HTMLElement>('[data-globe-intro]');
  if (!fig) return;
  const finish = () => fig.classList.add('intro-reveal', 'intro-done');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }

  const canvas = fig.querySelector<HTMLCanvasElement>('[data-globe-canvas]')!;
  const ctx = canvas.getContext('2d')!;
  const $ = (s: string) => fig.querySelector<HTMLElement>(s);
  const latEl = $('[data-g-lat]'), lonEl = $('[data-g-lon]'), nodesEl = $('[data-g-nodes]');
  const statusEl = $('[data-g-status]'), secEl = $('[data-g-sec]'), secBar = $('[data-g-secbar]');
  const tags = [...fig.querySelectorAll<HTMLElement>('[data-g-tag]')];

  let W = 0, R0 = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.clientWidth;
    canvas.width = canvas.height = Math.round(W * dpr);
    R0 = W * 0.36;
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let rgb = '157 255 74';
  const readColor = () => { rgb = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim() || rgb; };
  readColor();
  const col = (a: number) => `rgb(${rgb} / ${a.toFixed(3)})`;

  // precompute land vectors
  const land: V3[] = [];
  for (let i = 0; i < globeDots.length; i += 2) land.push(toV(globeDots[i], globeDots[i + 1]));
  const homeV = toV(HOME.lat, HOME.lon);
  const nodeV = NODES.map((n) => toV(n.lat, n.lon));
  const particles = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), s: 0.04 + Math.random() * 0.1, l: 4 + Math.random() * 14 }));

  const start = performance.now();
  let frame = 0;

  const draw = (now: number) => {
    const t = Math.max(0, (now - start) / 1000);
    if (++frame % 30 === 0) readColor();
    const spin = easeInOut(clamp01(t / T_SPIN));
    const zoom = easeInOut(clamp01((t - T_SPIN) / T_ZOOM));
    // rotation: start 230° away and settle with India in front, slight tilt that levels to India's latitude
    const lon0 = (HOME.lon - 230 * (1 - spin)) * D2R;
    const lat0 = (8 + (HOME.lat - 8) * spin) * D2R;
    const R = R0 * (1 + zoom * 1.6);
    const cx = W / 2, cy = W / 2;
    const sl = Math.sin(lon0), cl = Math.cos(lon0), sp = Math.sin(lat0), cp = Math.cos(lat0);
    // rotate a world vector into view space: y-axis spin by lon0, then x-axis tilt by lat0
    const rot = (v: V3): V3 => {
      const x = v[0] * cl - v[2] * sl;
      const z1 = v[0] * sl + v[2] * cl;
      return [x, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
    };
    const P = (v: V3, lift = 1) => [cx + v[0] * R * lift, cy - v[1] * R * lift, v[2]] as const;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, W);
    ctx.globalCompositeOperation = 'lighter';

    // rising data-stream particles
    for (const p of particles) {
      p.y -= p.s * 0.016;
      if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
      ctx.fillStyle = col(0.18);
      ctx.fillRect(p.x * W, p.y * W, 1.2, p.l);
    }

    // sphere body + pulsing rim
    const pulse = 0.5 + 0.5 * Math.sin(t * 3);
    const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
    g.addColorStop(0, col(0.16)); g.addColorStop(0.75, col(0.05)); g.addColorStop(1, col(0.22 + pulse * 0.1));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col(0.6 + pulse * 0.3); ctx.lineWidth = 1.5;
    ctx.shadowColor = col(0.9); ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // graticule (front bright, back faint so it reads as a hologram)
    ctx.lineWidth = 0.7;
    const line = (pts: V3[]) => {
      for (let i = 1; i < pts.length; i++) {
        const a = rot(pts[i - 1]), b = rot(pts[i]);
        const z = (a[2] + b[2]) / 2;
        ctx.strokeStyle = col(z > 0 ? 0.12 + z * 0.22 : 0.035);
        const pa = P(a), pb = P(b);
        ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
      }
    };
    for (let la = -60; la <= 60; la += 20) { const pts: V3[] = []; for (let lo = -180; lo <= 180; lo += 6) pts.push(toV(la, lo)); line(pts); }
    for (let lo = -180; lo < 180; lo += 20) { const pts: V3[] = []; for (let la = -84; la <= 84; la += 6) pts.push(toV(la, lo)); line(pts); }

    // land dots with twinkle
    for (let i = 0; i < land.length; i++) {
      const v = rot(land[i]);
      const [x, y, z] = P(v);
      if (z > 0) {
        const tw = 0.75 + 0.25 * Math.sin(t * 4 + i * 1.7);
        ctx.fillStyle = col((0.35 + z * 0.65) * tw);
        const s = 1.1 + z * 1.1 + zoom * 1.2;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      } else {
        ctx.fillStyle = col(0.07);
        ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
      }
    }

    // arcs from home with travelling data packets
    const hv = rot(homeV);
    nodeV.forEach((nv0, k) => {
      const dot = homeV[0] * nv0[0] + homeV[1] * nv0[1] + homeV[2] * nv0[2];
      const om = Math.acos(Math.max(-1, Math.min(1, dot)));
      if (om < 0.05) return;
      const so = Math.sin(om);
      const pts: (readonly [number, number, number])[] = [];
      for (let s = 0; s <= 24; s++) {
        const f = s / 24;
        const a = Math.sin((1 - f) * om) / so, b = Math.sin(f * om) / so;
        const v = rot([homeV[0] * a + nv0[0] * b, homeV[1] * a + nv0[1] * b, homeV[2] * a + nv0[2] * b]);
        pts.push(P(v, 1 + Math.sin(f * Math.PI) * 0.18 * om));
      }
      ctx.strokeStyle = col(0.28); ctx.lineWidth = 0.9;
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
      // packet
      const f = (t * 0.45 + k * 0.137) % 1;
      const p = pts[Math.floor(f * 24)];
      if (p[2] > -0.2) { ctx.fillStyle = col(0.95); ctx.beginPath(); ctx.arc(p[0], p[1], 1.8, 0, Math.PI * 2); ctx.fill(); }
      // node pulse
      const nv = rot(nv0);
      if (nv[2] > 0) {
        const [x, y] = P(nv);
        const ph = (t * 1.2 + k * 0.3) % 1;
        ctx.strokeStyle = col(0.7 * (1 - ph)); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x, y, 2 + ph * 8, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = col(0.9); ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
    });

    // home ping (bigger after the globe settles)
    if (hv[2] > 0) {
      const [x, y] = P(hv);
      for (let r = 0; r < 3; r++) {
        const ph = (t * 0.9 + r / 3) % 1;
        ctx.strokeStyle = col((1 - ph) * (0.5 + spin * 0.5)); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 3 + ph * (14 + zoom * 30), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = col(1); ctx.shadowColor = col(1); ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      // crosshair locks on during the zoom
      if (spin > 0.85) {
        const c = 18 + (1 - zoom) * 10, a = clamp01((spin - 0.85) / 0.15);
        ctx.strokeStyle = col(0.8 * a); ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x - c, y); ctx.lineTo(x - c / 2.5, y); ctx.moveTo(x + c / 2.5, y); ctx.lineTo(x + c, y);
        ctx.moveTo(x, y - c); ctx.lineTo(x, y - c / 2.5); ctx.moveTo(x, y + c / 2.5); ctx.lineTo(x, y + c);
        ctx.stroke();
      }
    }

    // orbit rings with satellites (fade out while zooming)
    const ringA = 1 - zoom;
    if (ringA > 0.02) {
      [{ rx: 1.32, ry: 0.3, tilt: -0.28 + Math.sin(t * 0.6) * 0.06, sp: 0.9 }, { rx: 1.18, ry: 0.42, tilt: 0.5 + Math.cos(t * 0.5) * 0.05, sp: -1.3 }].forEach((o, k) => {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.tilt);
        ctx.strokeStyle = col(0.35 * ringA); ctx.lineWidth = 1;
        ctx.setLineDash(k ? [3, 6] : []);
        ctx.lineDashOffset = -t * 20;
        ctx.beginPath(); ctx.ellipse(0, 0, R0 * o.rx, R0 * o.ry, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        const a = t * o.sp;
        ctx.fillStyle = col(ringA); ctx.shadowColor = col(1); ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(Math.cos(a) * R0 * o.rx, Math.sin(a) * R0 * o.ry, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0; ctx.restore();
      });
    }

    // outer HUD ring: rotating ticks + radar sweep
    ctx.save(); ctx.translate(cx, cy);
    const Ro = W * 0.47;
    ctx.rotate(-t * 0.25);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2, long = i % 6 === 0;
      ctx.strokeStyle = col(long ? 0.5 : 0.18); ctx.lineWidth = long ? 1.4 : 0.8;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * Ro, Math.sin(a) * Ro); ctx.lineTo(Math.cos(a) * (Ro - (long ? 9 : 4)), Math.sin(a) * (Ro - (long ? 9 : 4))); ctx.stroke();
    }
    ctx.rotate(t * 0.25 + t * 1.6);
    const sweep = ctx.createLinearGradient(0, 0, Ro, 0);
    sweep.addColorStop(0, col(0)); sweep.addColorStop(1, col(0.35));
    ctx.fillStyle = col(0.06);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, Ro - 10, -0.35, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = sweep; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Ro - 10, 0); ctx.stroke();
    ctx.restore();

    ctx.globalCompositeOperation = 'source-over';
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);

  // ---- HUD labels ----
  const scramble = (el: HTMLElement | null, final: string, until: number) => {
    if (!el) return;
    const tick = () => {
      const t = (performance.now() - start) / 1000;
      if (t >= until) { el.textContent = final; return; }
      el.textContent = final.replace(/\d/g, () => String(Math.floor(Math.random() * 10)));
      timers.push(window.setTimeout(tick, 60));
    };
    tick();
  };
  scramble(latEl, `${HOME.lat.toFixed(4)}°N`, T_SPIN);
  scramble(lonEl, `${HOME.lon.toFixed(4)}°E`, T_SPIN + 0.2);
  const countTo = (el: HTMLElement | null, n: number, dur: number) => {
    if (!el) return;
    const tick = () => {
      const p = clamp01((performance.now() - start) / 1000 / dur);
      el.textContent = String(Math.round(n * p));
      if (p < 1) timers.push(window.setTimeout(tick, 40));
    };
    tick();
  };
  countTo(nodesEl, 147, T_SPIN);
  countTo(secEl, 100, T_TOTAL);
  if (secBar) { secBar.style.transition = `width ${T_TOTAL}s cubic-bezier(.22,1,.36,1)`; requestAnimationFrame(() => (secBar.style.width = '100%')); }
  tags.forEach((el, i) => timers.push(window.setTimeout(() => el.classList.add('is-on'), 600 + i * 550)));
  if (statusEl) {
    const msgs = ['SCANNING NETWORK', 'TRACING SIGNAL', 'LOCKING TARGET', 'SUBJECT LOCATED'];
    msgs.forEach((m, i) => timers.push(window.setTimeout(() => (statusEl.textContent = m), i * (T_TOTAL * 1000) / msgs.length)));
  }

  // ---- reveal ----
  timers.push(window.setTimeout(() => fig.classList.add('intro-reveal'), T_TOTAL * 1000));
  timers.push(window.setTimeout(() => { fig.classList.add('intro-done'); stopGlobe(); ro.disconnect(); }, T_TOTAL * 1000 + 1300));
}
