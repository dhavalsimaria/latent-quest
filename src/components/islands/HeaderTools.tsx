import CommandPalette from './CommandPalette';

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
      <CommandPalette />
      <button type="button" className="tool" onClick={toggle}>
        Light / dark
      </button>
    </>
  );
}
