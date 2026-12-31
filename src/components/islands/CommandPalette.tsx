import { useEffect, useMemo, useRef, useState } from 'react';

interface Entry {
  label: string;
  kind: 'module' | 'term' | 'page';
  href: string;
}

const typing = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

const SHORTCUTS = [
  ['Ctrl K or ⌘ K', 'Jump to a module or term'],
  ['?', 'This sheet'],
  ['t', 'Switch light and dark'],
  ['← →', 'Step a focused diagram'],
  ['i', 'Interview mode on the section in view'],
] as const;

export default function CommandPalette() {
  const palette = useRef<HTMLDialogElement>(null);
  const help = useRef<HTMLDialogElement>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const open = () => {
    if (palette.current?.open) return;
    setQuery('');
    setActive(0);
    palette.current?.showModal();
    if (!entries.length)
      fetch('/search-index.json')
        .then((r) => r.json() as Promise<Entry[]>)
        .then(setEntries)
        .catch(() => setEntries([]));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      } else if (!typing(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === '?') help.current?.showModal();
        if (e.key === 't') {
          const root = document.documentElement;
          root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
          try {
            localStorage.setItem('lq:theme', root.dataset.theme);
          } catch {
            /* not persisted */
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? entries.filter((e) => e.label.toLowerCase().includes(q))
      : entries.filter((e) => e.kind !== 'term');
    return list.slice(0, 40);
  }, [entries, query]);

  return (
    <>
      <button type="button" className="tool" onClick={open} aria-keyshortcuts="Control+K Meta+K">
        Search
      </button>
      <dialog ref={palette} className="sheet" aria-label="Jump to a module or term">
        <label className="label" htmlFor="palette-q">
          Jump to
        </label>
        <input
          id="palette-q"
          className="field"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={found[active] ? `opt-${active}` : undefined}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setActive((a) => Math.min(a + 1, found.length - 1));
            else if (e.key === 'ArrowUp') setActive((a) => Math.max(a - 1, 0));
            else if (e.key === 'Enter' && found[active]) location.assign(found[active].href);
            else return;
            e.preventDefault();
          }}
        />
        <ul id="palette-list" className="palette-list" role="listbox" aria-label="Results">
          {found.map((r, i) => (
            <li key={r.href + r.label} id={`opt-${i}`} role="option" aria-selected={i === active}>
              <a href={r.href} tabIndex={-1}>
                <span>{r.label}</span>
                <span className="label">{r.kind}</span>
              </a>
            </li>
          ))}
        </ul>
        <form method="dialog">
          <button className="tool">Close (Esc)</button>
        </form>
      </dialog>
      <dialog ref={help} className="sheet" aria-labelledby="keys-h">
        <h2 id="keys-h">Keyboard</h2>
        <table>
          <tbody>
            {SHORTCUTS.map(([k, d]) => (
              <tr key={k}>
                <td>
                  <kbd>{k}</kbd>
                </td>
                <td>{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <form method="dialog">
          <button className="tool">Close (Esc)</button>
        </form>
      </dialog>
    </>
  );
}
