import type { ReactNode } from "react";
import { Layout, PageHeader, Panel } from "@/components/Layout";

const F = ({ children }: { children: ReactNode }) => <div className="my-2 rounded bg-muted px-3 py-2 font-mono text-xs">{children}</div>;

export function MethodologyPage() {
  return (
    <Layout>
      <PageHeader title="Methodology" subtitle="How CartLens computes segments and rules" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="1 · RFM + K-Means">
          <p className="text-sm text-muted-foreground">Each customer is described by Recency (days since last purchase), Frequency (orders) and Monetary (spend). Features are z-scored so no unit dominates, centroids are seeded with K-Means++, and points are reassigned until centroids move less than 1e-4.</p>
          <F>z = (x − μ) / σ</F><F>WCSS = Σₖ Σ_{"{x∈Cₖ}"} ‖x − μₖ‖²</F>
          <svg viewBox="0 0 300 110" className="mt-2 w-full">{[[40, 30], [55, 45], [35, 55], [60, 25], [200, 70], [220, 85], [210, 60], [240, 75], [130, 30], [140, 20], [120, 40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill={i < 4 ? "var(--primary)" : i < 8 ? "var(--secondary)" : "#B45309"} opacity=".7" />)}{[[48, 39], [218, 72], [130, 30]].map(([x, y], i) => <path key={i} d={`M${x! - 6} ${y! - 6}L${x! + 6} ${y! + 6}M${x! + 6} ${y! - 6}L${x! - 6} ${y! + 6}`} stroke="var(--foreground)" strokeWidth="2" />)}<text x="150" y="105" textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">× = centroid</text></svg>
        </Panel>
        <Panel title="2 · Elbow method">
          <p className="text-sm text-muted-foreground">WCSS always falls as k grows. The "elbow" — where extra clusters stop paying off — suggests a sensible k. We compute k = 2…8.</p>
          <svg viewBox="0 0 300 110" className="mt-4 w-full"><polyline points="20,10 60,60 100,78 140,86 180,90 220,93 260,95" fill="none" stroke="var(--primary)" strokeWidth="2" /><circle cx="100" cy="78" r="6" fill="var(--secondary)" /><text x="108" y="70" fontSize="10" fill="var(--secondary)">elbow</text></svg>
        </Panel>
        <Panel title="3 · Apriori">
          <p className="text-sm text-muted-foreground">Count single items (L1). Join frequent (k−1)-itemsets sharing a prefix to make candidates Cₖ, prune any candidate with an infrequent subset, then scan transactions to count the rest.</p>
          <svg viewBox="0 0 300 70" className="mt-2 w-full">{["L1", "C2", "L2", "C3", "L3"].map((t, i) => <g key={t}><rect x={10 + i * 58} y="20" width="44" height="28" rx="4" fill={t.startsWith("L") ? "var(--primary)" : "var(--muted)"} /><text x={32 + i * 58} y="38" textAnchor="middle" fontSize="11" fill={t.startsWith("L") ? "white" : "var(--foreground)"}>{t}</text>{i < 4 && <path d={`M${54 + i * 58} 34h14`} stroke="var(--muted-foreground)" />}</g>)}</svg>
        </Panel>
        <Panel title="4 · FP-Growth">
          <p className="text-sm text-muted-foreground">Compress transactions into a prefix tree ordered by item frequency, linked by a header table. For each item, collect its prefix paths, build a conditional tree and recurse — no candidate generation.</p>
          <svg viewBox="0 0 300 110" className="mt-2 w-full">{[[150, 15, "∅"], [100, 50, "milk:6"], [210, 50, "bread:2"], [70, 90, "bread:4"], [140, 90, "eggs:2"]].map(([x, y, t], i) => <g key={i}><rect x={(x as number) - 28} y={(y as number) - 11} width="56" height="20" rx="4" fill="var(--card)" stroke="var(--primary)" /><text x={x as number} y={(y as number) + 3} textAnchor="middle" fontSize="10" fill="var(--foreground)">{t}</text></g>)}<path d="M140 26L105 39M160 26L205 39M95 61L75 79M110 61L135 79" stroke="var(--muted-foreground)" /><path d="M98 90Q150 70 182 52" stroke="var(--secondary)" strokeDasharray="3 3" fill="none" /></svg>
        </Panel>
        <Panel title="5 · Rule metrics" className="lg:col-span-2">
          <div className="grid gap-2 md:grid-cols-2">
            <F>support(A→B) = P(A ∪ B)</F><F>confidence(A→B) = support(A ∪ B) / support(A)</F>
            <F>lift(A→B) = confidence(A→B) / support(B)</F><F>conviction(A→B) = (1 − support(B)) / (1 − confidence)</F>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Lift &gt; 1 means items appear together more than chance; conviction grows as the rule rarely fails (∞ when confidence = 1).</p>
        </Panel>
      </div>
    </Layout>
  );
}
