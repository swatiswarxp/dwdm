import type { FrequentItemset, MiningResult, TransactionRecord } from "@/types/retail";

interface FPNode { item: string | null; count: number; parent: FPNode | null; children: Map<string, FPNode>; link: FPNode | null }
const node = (item: string | null, parent: FPNode | null): FPNode => ({ item, count: 0, parent, children: new Map(), link: null });

function buildTree(paths: { items: string[]; count: number }[], minCount: number) {
  const freq = new Map<string, number>();
  paths.forEach((p) => p.items.forEach((i) => freq.set(i, (freq.get(i) ?? 0) + p.count)));
  const order = [...freq].filter(([, c]) => c >= minCount).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const rank = new Map(order.map(([i], r) => [i, r]));
  const header = new Map<string, { count: number; head: FPNode | null }>(order.map(([i, c]) => [i, { count: c, head: null }]));
  const root = node(null, null); let nodes = 0;
  for (const p of paths) {
    let cur = root;
    for (const it of p.items.filter((i) => rank.has(i)).sort((a, b) => rank.get(a)! - rank.get(b)!)) {
      let ch = cur.children.get(it);
      if (!ch) { ch = node(it, cur); cur.children.set(it, ch); const h = header.get(it)!; ch.link = h.head; h.head = ch; nodes++; }
      ch.count += p.count; cur = ch;
    }
  }
  return { header, order, nodes };
}

export function fpGrowth(tx: TransactionRecord[], minSupport: number): MiningResult {
  const t0 = performance.now(); const n = tx.length; const minCount = Math.ceil(minSupport * n);
  const out: FrequentItemset[] = []; let conditionalTrees = 0;
  const base = buildTree(tx.map((t) => ({ items: [...new Set(t.items)], count: 1 })), minCount);
  const mine = (tree: ReturnType<typeof buildTree>, suffix: string[]) => {
    for (const [item] of [...tree.order].reverse()) {
      const h = tree.header.get(item)!; const items = [item, ...suffix];
      out.push({ items: [...items].sort(), count: h.count, support: h.count / n });
      const paths: { items: string[]; count: number }[] = [];
      for (let nd = h.head; nd; nd = nd.link) {
        const path: string[] = []; for (let p = nd.parent; p && p.item; p = p.parent) path.push(p.item);
        if (path.length) paths.push({ items: path, count: nd.count });
      }
      if (paths.length) { const sub = buildTree(paths, minCount); if (sub.order.length) { conditionalTrees++; mine(sub, items); } }
    }
  };
  mine(base, []);
  return { algorithm: "fpgrowth", itemsets: out.sort((a, b) => b.support - a.support), ms: performance.now() - t0, trace: { treeNodes: base.nodes, headerItems: base.order.length, conditionalTrees, frequent: out.length, minCount } };
}
