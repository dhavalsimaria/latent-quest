// Section reads (5 s in view), nav ticks, interview mode, and term-to-diagram highlighting.
import { $progress, record } from '../lib/progress/store';

const article = document.querySelector<HTMLElement>('[data-module]');
const key = article?.dataset.module;
const sections = [...document.querySelectorAll<HTMLElement>('[data-section]')];

if (key) {
  const timers = new Map<string, number>();
  const visible = new Set<HTMLElement>();

  const update = () => {
    const live = new Set<string>();
    for (const el of visible) live.add(el.dataset.section!);
    for (const [name, t] of timers) {
      if (!live.has(name) || document.hidden) {
        clearTimeout(t);
        timers.delete(name);
      }
    }
    if (document.hidden) return;
    for (const name of live) {
      if (!timers.has(name))
        timers.set(
          name,
          window.setTimeout(() => record(`section:${key}:${name}`), 5000),
        );
    }
  };

  // "In view" = at least 40% of the section, or of the screen for tall sections.
  const onIntersect = (entries: IntersectionObserverEntry[]) => {
    for (const e of entries) {
      const need = 0.4 * Math.min(e.boundingClientRect.height, window.innerHeight);
      if (e.isIntersecting && e.intersectionRect.height >= need)
        visible.add(e.target as HTMLElement);
      else visible.delete(e.target as HTMLElement);
    }
    update();
  };
  const observer = new IntersectionObserver(onIntersect, {
    threshold: Array.from({ length: 41 }, (_, i) => i / 40),
  });
  sections.forEach((s) => observer.observe(s));
  document.addEventListener('visibilitychange', update);

  const links = [...document.querySelectorAll<HTMLAnchorElement>('.reader-nav a')];
  $progress.subscribe((state) => {
    const ids = new Set(state.events.map((e) => e.id));
    for (const a of links) {
      const seen = ids.has(`section:${key}:${a.hash.slice(1)}`);
      a.dataset.seen = String(seen);
      a.querySelector('.tick-mark')!.textContent = seen ? '✓' : a.dataset.n!;
      a.querySelector('.sr-only')!.textContent = seen ? ', read' : '';
    }
  });

  const current = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const name = (e.target as HTMLElement).dataset.section;
        for (const a of links) a.setAttribute('aria-current', String(a.hash === `#${name}`));
      }
    },
    { rootMargin: '-20% 0px -70% 0px' },
  );
  sections.forEach((s) => current.observe(s));
}

const toggle = (button: HTMLButtonElement) => {
  const section = button.closest<HTMLElement>('.section')!;
  const on = section.dataset.brief !== 'true';
  section.dataset.brief = String(on);
  button.setAttribute('aria-pressed', String(on));
  button.textContent = on ? 'Show the full section' : 'Explain it like an interview';
};
document.querySelectorAll<HTMLButtonElement>('[data-interview]').forEach((b) => {
  b.addEventListener('click', () => toggle(b));
});
window.addEventListener('keydown', (e) => {
  const target = e.target as HTMLElement;
  if (e.key !== 'i' || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
    return;
  const inView = [...document.querySelectorAll<HTMLButtonElement>('[data-interview]')].find((b) => {
    const r = b.closest('.section')!.getBoundingClientRect();
    return r.bottom > 80 && r.top < window.innerHeight / 2;
  });
  if (inView) toggle(inView);
});

const announce = (term: string | null) =>
  window.dispatchEvent(new CustomEvent('lq:term', { detail: term }));
document.querySelectorAll<HTMLElement>('[data-term]').forEach((el) => {
  for (const type of ['pointerenter', 'focus'])
    el.addEventListener(type, () => announce(el.dataset.term!));
  for (const type of ['pointerleave', 'blur']) el.addEventListener(type, () => announce(null));
});
