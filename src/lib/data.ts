import type { CustomerRecord, TransactionRecord } from "@/types/retail";

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());

export function generateCustomers(n = 600, seed = 42): CustomerRecord[] {
  const r = mulberry32(seed);
  const profiles = [
    { rec: 12, f: 22, m: 204000 }, { rec: 45, f: 9, m: 68000 }, { rec: 150, f: 3, m: 18700 }, { rec: 25, f: 4, m: 25500 },
  ];
  return Array.from({ length: n }, (_, i) => {
    const p = profiles[Math.floor(r() * profiles.length)] ?? profiles[0]!;
    return {
      customer_id: `C${String(i + 1).padStart(4, "0")}`,
      recency: Math.max(1, Math.round(p.rec * (1 + 0.4 * gauss(r)))),
      frequency: Math.max(1, Math.round(p.f * (1 + 0.3 * gauss(r)))),
      monetary: Math.max(850, Math.round(p.m * (1 + 0.35 * gauss(r)) * 100) / 100),
    };
  });
}

export const ITEMS = ["milk", "bread", "eggs", "butter", "cheese", "yogurt", "apples", "bananas", "coffee", "tea", "sugar", "pasta", "tomato sauce", "rice", "chicken", "onions", "garlic", "cereal", "juice", "chips", "soda", "cookies", "diapers", "beer"];
const BUNDLES: [string[], number][] = [
  [["milk", "bread", "eggs"], 0.3], [["bread", "butter"], 0.2], [["pasta", "tomato sauce", "garlic"], 0.15],
  [["coffee", "sugar", "milk"], 0.15], [["chips", "soda"], 0.18], [["diapers", "beer"], 0.08], [["chicken", "rice", "onions"], 0.12], [["cereal", "milk", "bananas"], 0.14],
];

export function generateTransactions(n = 3000, seed = 7): TransactionRecord[] {
  const r = mulberry32(seed);
  return Array.from({ length: n }, (_, i) => {
    const set = new Set<string>();
    for (const [b, p] of BUNDLES) if (r() < p) b.forEach((it) => r() < 0.85 && set.add(it));
    const extra = 1 + Math.floor(r() * 3);
    for (let j = 0; j < extra; j++) set.add(ITEMS[Math.floor(r() * ITEMS.length)] ?? "milk");
    return { transaction_id: `T${String(i + 1).padStart(5, "0")}`, items: [...set] };
  });
}

export const MINI_CUSTOMERS: CustomerRecord[] = [
    [5, 25, 263500], [8, 20, 221000], [40, 10, 76500], [55, 8, 59500], [160, 2, 12750], [190, 1, 7650], [20, 5, 29750], [30, 4, 23800], [12, 18, 170000], [120, 3, 22100],
].map(([rec, f, m], i) => ({ customer_id: `M${i + 1}`, recency: rec!, frequency: f!, monetary: m! }));

export const MINI_TRANSACTIONS: TransactionRecord[] = [
  ["milk", "bread", "eggs"], ["bread", "butter"], ["milk", "bread", "butter"], ["chips", "soda"], ["milk", "eggs"],
  ["pasta", "tomato sauce"], ["milk", "bread"], ["chips", "soda", "beer"], ["bread", "butter", "eggs"], ["milk", "bread", "eggs", "butter"],
].map((items, i) => ({ transaction_id: `MT${i + 1}`, items }));
