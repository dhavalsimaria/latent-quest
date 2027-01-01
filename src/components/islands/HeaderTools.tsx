import CommandPalette from './CommandPalette';
import HeaderStatus from './HeaderStatus';

export default function HeaderTools() {
  const toggle = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('lq:theme', next);
    } catch {
      /* theme lasts for this page only */
    }
  };
  return (
    <>
      <HeaderStatus />
      <CommandPalette />
      <button type="button" className="tool" onClick={toggle} aria-label="Theme: light or dark">
        Theme
      </button>
    </>
  );
}
