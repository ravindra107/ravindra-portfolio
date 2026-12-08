/**
 * Accent colour switcher: sets <html data-accent="..."> and remembers the choice.
 * The very first paint is handled by an inline script in BaseLayout (no flash).
 */
const KEY = 'rsm-accent';

export function currentAccent() {
  return document.documentElement.dataset.accent || 'green';
}

export function setAccent(id: string) {
  document.documentElement.dataset.accent = id;
  try { localStorage.setItem(KEY, id); } catch { /* storage blocked */ }
  syncAccent();
}

export function syncAccent() {
  const id = currentAccent();
  document.querySelectorAll('[data-accent-set]').forEach((b) => b.setAttribute('aria-checked', String(b.getAttribute('data-accent-set') === id)));
}

function closeMenus(except?: Element | null) {
  document.querySelectorAll('[data-accent-menu]').forEach((m) => {
    if (m === except) return;
    m.querySelector<HTMLElement>('[data-accent-panel]')!.hidden = true;
    m.querySelector('[data-accent-trigger]')?.setAttribute('aria-expanded', 'false');
  });
}

let wired = false;
export function initAccent() {
  syncAccent();
  if (wired) return;
  wired = true;
  document.addEventListener('click', (e) => {
    const t = e.target as Element;
    const opt = t.closest('[data-accent-set]');
    if (opt) { setAccent(opt.getAttribute('data-accent-set')!); closeMenus(); return; }
    const trigger = t.closest('[data-accent-trigger]');
    if (trigger) {
      const menu = trigger.closest('[data-accent-menu]')!;
      const panel = menu.querySelector<HTMLElement>('[data-accent-panel]')!;
      closeMenus(menu);
      panel.hidden = !panel.hidden;
      trigger.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) panel.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
      return;
    }
    if (!t.closest('[data-accent-panel]')) closeMenus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('[data-accent-panel]:not([hidden])');
    if (open) { closeMenus(); open.closest('[data-accent-menu]')?.querySelector<HTMLElement>('[data-accent-trigger]')?.focus(); }
  });
}
