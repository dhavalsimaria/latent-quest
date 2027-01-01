// One calm message when stored progress was unreadable or cannot be saved.
import { $storageNotice, corruptBlob } from '../lib/progress/store';

function show(kind: 'corrupt' | 'unavailable') {
  const bar = document.createElement('div');
  bar.className = 'wrap plate';
  bar.setAttribute('role', 'status');
  const text = document.createElement('p');
  text.textContent =
    kind === 'corrupt'
      ? 'Your saved progress could not be read, so this browser starts from a clean sheet. The old data is kept if you want to inspect it.'
      : 'This browser is not allowing local storage, so progress lasts only while the tab is open.';
  bar.append(text);
  const blob = corruptBlob();
  if (kind === 'corrupt' && blob !== null) {
    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'tool';
    save.textContent = 'Download the unreadable data';
    save.addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([blob], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'latent-quest-unreadable-progress.json';
      a.click();
      URL.revokeObjectURL(url);
    });
    bar.append(save);
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'tool';
  close.textContent = 'Dismiss';
  close.addEventListener('click', () => bar.remove());
  bar.append(' ', close);
  document.getElementById('main')?.prepend(bar);
}

const kind = $storageNotice.get();
if (kind) show(kind);
