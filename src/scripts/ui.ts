/**
 * Lightweight UI behaviour (no framework): mobile menu, scroll reveals, skill bars,
 * count-ups, typewriter terminals, heading scramble and card tilt.
 * Runs on every page load, including View Transition navigations.
 * Step 4 will move the heavier motion to GSAP/Lenis and add sound.
 */
import { initSound, play } from './sound';
import { initAccent } from './accent';
import { initGlobeIntro, stopGlobe } from './globe';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function menu() {
  const panel = document.getElementById('mobile-menu');
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  if (!panel || !openBtn) return;
  const close = () => {
    panel.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => (panel.hidden = true), 300);
    openBtn.focus();
  };
  openBtn.addEventListener('click', () => {
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('is-open'));
    openBtn.setAttribute('aria-expanded', 'true');
    panel.querySelector<HTMLElement>('a')?.focus();
  });
  panel.querySelectorAll('[data-menu-close]').forEach((el) => el.addEventListener('click', close));
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}

function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  if (reduced()) { el.textContent = String(target); return; }
  const start = performance.now(), dur = 1400;
  const tick = (t: number) => {
    const p = Math.min(1, (t - start) / dur);
    el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const GLYPHS = '!<>-_\\/[]{}=+*^?#01';
function scramble(el: HTMLElement) {
  const final = el.textContent ?? '';
  if (reduced()) return;
  let frame = 0;
  const total = 22;
  const step = () => {
    el.textContent = final.split('').map((c, i) => {
      if (c === ' ' || c === '/' || i / final.length < frame / total) return c;
      return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }).join('');
    if (++frame <= total) setTimeout(step, 35); else el.textContent = final;
  };
  step();
}

async function typeTerminal(term: HTMLElement) {
  const spans = [...term.querySelectorAll<HTMLElement>('[data-type]')];
  if (reduced()) return;
  const texts = spans.map((s) => s.textContent ?? '');
  spans.forEach((s) => { s.style.minHeight = '1em'; s.textContent = ''; });
  for (let i = 0; i < spans.length; i++) {
    for (const ch of texts[i]) {
      spans[i].textContent += ch;
      if (ch !== ' ') play('key');
      await new Promise((r) => setTimeout(r, 18 + Math.random() * 30));
    }
    await new Promise((r) => setTimeout(r, 220));
  }
}

function observe() {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target as HTMLElement;
      io.unobserve(el);
      el.classList.add('is-in');
      if (el.dataset.count !== undefined) countUp(el);
      if (el.hasAttribute('data-terminal')) typeTerminal(el);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });

  // stagger siblings in the same grid
  document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((g) => {
    [...g.querySelectorAll<HTMLElement>('[data-reveal]')].forEach((el, i) => el.style.setProperty('--d', `${i * 0.12}s`));
  });
  document.querySelectorAll('[data-reveal], [data-bar], [data-count], [data-terminal]').forEach((el) => io.observe(el));
  document.querySelectorAll<HTMLElement>('[data-scramble]').forEach(scramble);
}

function tilt() {
  if (reduced() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    card.style.transition = 'transform .25s ease-out';
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
    });
    card.addEventListener('pointerleave', () => (card.style.transform = ''));
  });
}

function contactForm() {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const out = form.querySelector<HTMLElement>('[data-form-status]')!;
  const btn = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const say = (msg: string, ok: boolean) => {
    out.hidden = false;
    out.className = `mt-4 font-mono text-sm ${ok ? 'text-neon' : 'text-danger'}`;
    out.textContent = msg;
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let firstBad: HTMLElement | null = null;
    form.querySelectorAll<HTMLInputElement>('[required]').forEach((f) => {
      const bad = !f.checkValidity();
      f.setAttribute('aria-invalid', String(bad));
      if (bad && !firstBad) firstBad = f;
    });
    if (firstBad) { (firstBad as HTMLElement).focus(); say('> error: please fill in every field with a valid value [FAIL]', false); return; }

    const key = form.dataset.key;
    if (!key) { say('> preview mode: form key not configured — message not sent. Email me directly instead.', false); return; }
    btn.disabled = true;
    say('> transmitting packet...', true);
    try {
      const data = Object.fromEntries(new FormData(form));
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, access_key: key, subject: `Portfolio enquiry: ${data.project_type}` }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || res.statusText);
      form.reset();
      say('> message sent. I will reply within 24h [OK]', true);
      play('success');
    } catch (err) {
      say(`> error: ${(err as Error).message || 'network failure'} — try email instead [FAIL]`, false);
    } finally { btn.disabled = false; }
  });
}

document.addEventListener('astro:page-load', () => {
  document.documentElement.classList.add('js');
  initSound(); initAccent(); initGlobeIntro(); menu(); observe(); tilt(); contactForm();
});

document.addEventListener('astro:before-swap', stopGlobe);
