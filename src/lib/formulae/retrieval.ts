export const RRF_K = 60;

/** Reciprocal Rank Fusion: score(d) = Σ over lists of 1 / (k + rank), rank from 1. */
export function rrf(lists: string[][], k: number = RRF_K) {
  const scores = new Map<string, number>();
  for (const list of lists)
    list.forEach((doc, i) => scores.set(doc, (scores.get(doc) ?? 0) + 1 / (k + i + 1)));
  return [...scores]
    .map(([doc, score]) => ({ doc, score }))
    .sort((a, b) => b.score - a.score || a.doc.localeCompare(b.doc));
}

export function precisionAtK(relevant: boolean[], k: number): number {
  const top = relevant.slice(0, k);
  return top.length ? top.filter(Boolean).length / top.length : 0;
}

export function recallAtK(relevant: boolean[], k: number, totalRelevant: number): number {
  return totalRelevant > 0 ? relevant.slice(0, k).filter(Boolean).length / totalRelevant : 0;
}

/** Word ranges [start, end) of fixed-size chunks with overlap. */
export function chunkWords(total: number, size: number, overlap: number): [number, number][] {
  const step = Math.max(1, size - overlap);
  const out: [number, number][] = [];
  for (let start = 0; start < total; start += step) {
    const end = Math.min(start + size, total);
    out.push([start, end]);
    if (end === total) break;
  }
  return out;
}

/** The size of the smallest group sharing the same quasi-identifiers. */
export function kAnonymity(keys: string[]): number {
  const groups = new Map<string, number>();
  for (const key of keys) groups.set(key, (groups.get(key) ?? 0) + 1);
  return groups.size ? Math.min(...groups.values()) : 0;
}
