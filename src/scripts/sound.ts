/**
 * UI sound effects (Howler.js). OFF by default; the choice is saved in localStorage.
 * Files live in /public/sounds — swap any .wav for your own file with the same name.
 */
import { Howl, Howler } from 'howler';

export type SoundName = 'hover' | 'click' | 'key' | 'boot' | 'whoosh' | 'success';
const VOLUME: Record<SoundName, number> = { hover: 0.18, click: 0.25, key: 0.12, boot: 0.25, whoosh: 0.22, success: 0.28 };
const KEY = 'rsm-sound';

let enabled = false;
try { enabled = localStorage.getItem(KEY) === 'on'; } catch { /* storage blocked */ }

const howls = new Map<SoundName, Howl>();
const lastPlayed = new Map<SoundName, number>();
const MIN_GAP: Partial<Record<SoundName, number>> = { hover: 90, key: 35, whoosh: 300 };

function base() {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="sound-base"]');
  return new URL(meta?.content ?? '/sounds/', location.href).href;
}

function howl(name: SoundName) {
  let h = howls.get(name);
  if (!h) {
    h = new Howl({ src: [`${base()}${name}.wav`], volume: VOLUME[name], preload: true });
    howls.set(name, h);
  }
  return h;
}

export function play(name: SoundName) {
  if (!enabled) return;
  const now = performance.now();
  if (now - (lastPlayed.get(name) ?? 0) < (MIN_GAP[name] ?? 0)) return;
  lastPlayed.set(name, now);
  howl(name).play();
}

export const isEnabled = () => enabled;

export function setEnabled(on: boolean) {
  enabled = on;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* ignore */ }
  Howler.mute(!on);
  if (on) {
    (['hover', 'click', 'key', 'whoosh', 'success'] as SoundName[]).forEach(howl); // warm up
    play('boot');
  }
  syncToggles();
}

export function syncToggles() {
  document.querySelectorAll<HTMLButtonElement>('[data-sound-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(enabled));
    btn.classList.toggle('is-on', enabled);
    const label = btn.querySelector('[data-sound-label]');
    if (label) label.textContent = enabled ? 'ON' : 'OFF';
  });
}

// ---- Global wiring (attached once; survives View Transition navigations) ----
let wired = false;
export function initSound() {
  syncToggles();
  if (wired) return;
  wired = true;

  document.addEventListener('click', (e) => {
    const t = e.target as Element;
    const toggle = t.closest('[data-sound-toggle]');
    if (toggle) { setEnabled(!enabled); return; }
    if (t.closest('a, button, [data-sound="click"], select')) play('click');
  });

  document.addEventListener('pointerover', (e) => {
    const t = (e.target as Element).closest('[data-sound="hover"], .nav-link, .cyber-btn');
    const from = (e.relatedTarget as Element | null)?.closest?.('[data-sound="hover"], .nav-link, .cyber-btn');
    if (t && t !== from) play('hover');
  });

  document.addEventListener('astro:before-preparation', () => play('whoosh'));
}
