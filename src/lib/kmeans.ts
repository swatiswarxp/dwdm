import type { CustomerRecord, KMeansResult, SegmentedCustomer, ClusterSummary } from "@/types/retail";
import { mulberry32 } from "./data";

type V = [number, number, number];
const d2 = (a: V, b: V) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

export function standardize(data: CustomerRecord[]): V[] {
  const cols = (["recency", "frequency", "monetary"] as const).map((k) => {
    const v = data.map((d) => d[k]); const mean = v.reduce((s, x) => s + x, 0) / v.length;
    const sd = Math.sqrt(v.reduce((s, x) => s + (x - mean) ** 2, 0) / v.length) || 1;
    return { k, mean, sd };
  });
  return data.map((d) => cols.map((c) => (d[c.k] - c.mean) / c.sd) as V);
}

function initPlusPlus(X: V[], k: number, r: () => number): V[] {
  const c: V[] = [X[Math.floor(r() * X.length)]!];
  while (c.length < k) {
    const ds = X.map((x) => Math.min(...c.map((ci) => d2(x, ci))));
    let t = r() * ds.reduce((s, x) => s + x, 0); let i = 0;
    for (; i < ds.length - 1; i++) { t -= ds[i]!; if (t <= 0) break; }
    c.push([...X[i]!] as V);
  }
  return c;
}

function core(X: V[], k: number, seed = 1, maxIter = 100) {
  const r = mulberry32(seed); let C = initPlusPlus(X, k, r);
  const assign = new Array<number>(X.length).fill(0); const trace: KMeansResult["trace"] = [];
  let converged = false; let wcss = 0; let it = 0;
  for (it = 1; it <= maxIter; it++) {
    wcss = 0;
    X.forEach((x, i) => {
      let best = 0, bd = Infinity;
      C.forEach((c, j) => { const d = d2(x, c); if (d < bd) { bd = d; best = j; } });
      assign[i] = best; wcss += bd;
    });
    const next = C.map((c, j) => {
      const pts = X.filter((_, i) => assign[i] === j);
      return pts.length ? ([0, 1, 2].map((a) => pts.reduce((s, p) => s + p[a]!, 0) / pts.length) as V) : c;
    });
    const shift = Math.max(...next.map((n, j) => Math.sqrt(d2(n, C[j]!))));
    trace.push({ iteration: it, shift, wcss }); C = next;
    if (shift < 1e-4) { converged = true; break; }
  }
  return { assign, wcss, iterations: Math.min(it, maxIter), converged, trace };
}

export function runKMeans(data: CustomerRecord[], k: number): KMeansResult {
  const t0 = performance.now(); const X = standardize(data); const kk = Math.min(k, data.length);
  const { assign, wcss, iterations, converged, trace } = core(X, kk);
  const raw = Array.from({ length: kk }, (_, j) => {
    const m = data.filter((_, i) => assign[i] === j); const n = m.length || 1;
    return { cluster: j, size: m.length, avgRecency: m.reduce((s, x) => s + x.recency, 0) / n, avgFrequency: m.reduce((s, x) => s + x.frequency, 0) / n, avgMonetary: m.reduce((s, x) => s + x.monetary, 0) / n, revenue: m.reduce((s, x) => s + x.monetary, 0) };
  });
  const labels = labelSegments(raw);
  const clusters: ClusterSummary[] = raw.map((c) => ({ ...c, segment: labels[c.cluster] ?? `Segment ${c.cluster + 1}` }));
  const customers: SegmentedCustomer[] = data.map((d, i) => ({ ...d, cluster: assign[i] ?? 0, segment: labels[assign[i] ?? 0] ?? "", z: X[i]! }));
  return { k: kk, customers, clusters, wcss, iterations, converged, ms: performance.now() - t0, trace };
}

/** Rank clusters by an RFM score (low recency, high frequency/monetary) and name them. */
export function labelSegments(c: { cluster: number; avgRecency: number; avgFrequency: number; avgMonetary: number }[]): Record<number, string> {
  const names = ["Champions", "Loyal", "Potential", "Needs Attention", "At Risk", "Hibernating", "Lost", "Dormant"];
  const maxR = Math.max(...c.map((x) => x.avgRecency), 1), maxF = Math.max(...c.map((x) => x.avgFrequency), 1), maxM = Math.max(...c.map((x) => x.avgMonetary), 1);
  const ranked = [...c].sort((a, b) => (b.avgFrequency / maxF + b.avgMonetary / maxM - b.avgRecency / maxR) - (a.avgFrequency / maxF + a.avgMonetary / maxM - a.avgRecency / maxR));
  const out: Record<number, string> = {};
  ranked.forEach((x, i) => { out[x.cluster] = i === ranked.length - 1 && ranked.length > 2 ? "Lost" : names[i] ?? `Segment ${i + 1}`; });
  return out;
}

export function elbow(data: CustomerRecord[], from = 2, to = 8) {
  const X = standardize(data);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((k) => k <= data.length).map((k) => ({ k, wcss: Math.round(core(X, k).wcss * 10) / 10 }));
}
