import { persistentAtom, setPersistentEngine } from '@nanostores/persistent';
import { atom } from 'nanostores';
import { loadStored } from '../safe/progress';
import { apply, type Reward } from './apply';
import { emptyState, type Catalogue, type ProgressEvent, type ProgressState } from './types';

export const PROGRESS_KEY = 'lq:progress:v1';
export const CORRUPT_KEY = 'lq:progress:corrupt';

export const $storageNotice = atom<'corrupt' | 'unavailable' | null>(null);

const browser = typeof window !== 'undefined';

export function catalogue(): Catalogue {
  if (!browser) return { modules: [] };
  // Written by the build from validated content; same trust level as the script itself.
  return JSON.parse(document.body.dataset.catalogue ?? '{"modules":[]}') as Catalogue;
}

function usableStorage(): Storage | null {
  try {
    const s = window.localStorage;
    s.setItem('lq:probe', '1');
    s.removeItem('lq:probe');
    return s;
  } catch {
    return null;
  }
}

if (browser) {
  const storage = usableStorage();
  if (!storage) $storageNotice.set('unavailable');
  const memory: Record<string, string> = {};
  // Writes must never throw (quota, private mode).
  const engine = new Proxy(memory, {
    set(target, key: string, value: string) {
      target[key] = value;
      try {
        storage?.setItem(key, value);
      } catch {
        $storageNotice.set('unavailable');
      }
      return true;
    },
    deleteProperty(target, key: string) {
      delete target[key];
      try {
        storage?.removeItem(key);
      } catch {
        /* nothing to do */
      }
      return true;
    },
  });

  if (storage) {
    const raw = storage.getItem(PROGRESS_KEY);
    if (raw !== null) {
      memory[PROGRESS_KEY] = raw;
      if (loadStored(raw, catalogue()).corrupt) {
        $storageNotice.set('corrupt');
        try {
          storage.setItem(CORRUPT_KEY, raw.slice(0, 1024 * 1024));
          storage.removeItem(PROGRESS_KEY);
        } catch {
          /* keep going with an empty state */
        }
        delete memory[PROGRESS_KEY];
      }
    }
  }

  setPersistentEngine(engine, {
    addEventListener(_key, listener) {
      window.addEventListener('storage', listener as unknown as EventListener);
    },
    removeEventListener(_key, listener) {
      window.removeEventListener('storage', listener as unknown as EventListener);
    },
  });
}

export const $progress = persistentAtom<ProgressState>(PROGRESS_KEY, emptyState(), {
  encode: JSON.stringify,
  decode: (raw) => loadStored(raw, catalogue()).state,
});

export function corruptBlob(): string | null {
  try {
    return window.localStorage.getItem(CORRUPT_KEY);
  } catch {
    return null;
  }
}

export const localDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The rewards of the latest action, for the on-screen acknowledgement. */
export const $rewards = atom<{ seq: number; eventId: string; rewards: Reward[] }>({
  seq: 0,
  eventId: '',
  rewards: [],
});

export function record(id: string, extra: Pick<ProgressEvent, 'ok' | 'score'> = {}): Reward[] {
  const now = new Date();
  const event = { id, t: now.getTime(), d: localDay(now), ...extra };
  const { state, rewards } = apply($progress.get(), event, catalogue());
  if (state !== $progress.get()) $progress.set(state);
  if (rewards.length) $rewards.set({ seq: $rewards.get().seq + 1, eventId: id, rewards });
  return rewards;
}
