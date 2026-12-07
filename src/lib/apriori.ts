import type { FrequentItemset, MiningResult, TransactionRecord } from "@/types/retail";
import { key } from "./rules";

export function apriori(tx: TransactionRecord[], minSupport: number): MiningResult {
  const t0 = performance.now(); const n = tx.length; const minCount = Math.ceil(minSupport * n);
  const sets = tx.map((t) => new Set(t.items));
  const count = (c: string[]) => sets.reduce((s, t) => s + (c.every((i) => t.has(i)) ? 1 : 0), 0);
  const c1 = new Map<string, number>();
  tx.forEach((t) => t.items.forEach((i) => c1.set(i, (c1.get(i) ?? 0) + 1)));
  let L: string[][] = [...c1].filter(([, c]) => c >= minCount).map(([i]) => [i]).sort();
  const result: FrequentItemset[] = L.map((s) => ({ items: s, count: c1.get(s[0]!) ?? 0, support: (c1.get(s[0]!) ?? 0) / n }));
  let candidates = c1.size, pruned = 0, levels = 1;
  while (L.length > 1) {
    const prev = new Set(L.map(key)); const Ck: string[][] = [];
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i]!, b = L[j]!;
      if (a.slice(0, -1).join("|") !== b.slice(0, -1).join("|")) continue;
      const c = [...a, b[b.length - 1]!].sort();
      if (c.every((_, x) => prev.has(key(c.filter((__, y) => y !== x))))) Ck.push(c); else pruned++;
    }
    candidates += Ck.length; const next: string[][] = [];
    for (const c of Ck) { const ct = count(c); if (ct >= minCount) { next.push(c); result.push({ items: c, count: ct, support: ct / n }); } }
    if (!next.length) break; L = next.sort((a, b) => key(a).localeCompare(key(b))); levels++;
  }
  return { algorithm: "apriori", itemsets: result.sort((a, b) => b.support - a.support), ms: performance.now() - t0, trace: { candidates, pruned, levels, frequent: result.length, minCount } };
}
