import { useMemo, useState } from "react";
import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from "recharts";
import { useRetail, type Algo } from "@/context/RetailContext";
import { Layout, PageHeader, Panel } from "@/components/Layout";
import { TelemetryBox } from "@/components/TelemetryBox";
import { DataTable } from "@/components/DataTable";

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

export function BasketPage() {
  const { minSupport, setMinSupport, minConfidence, setMinConfidence, algo, setAlgo, mining, comparison, rules, transactions } = useRetail();
  const items = useMemo(() => [...new Set(transactions.flatMap((t) => t.items))].sort(), [transactions]);
  const [pick, setPick] = useState("");
  const item = items.includes(pick) ? pick : items[0] ?? "";
  const together = rules.filter((r) => r.antecedent.length === 1 && r.antecedent[0] === item).slice(0, 6);
  const scatter = rules.map((r) => ({ support: +(r.support * 100).toFixed(2), confidence: +(r.confidence * 100).toFixed(1), lift: +r.lift.toFixed(2), name: `${r.antecedent.join("+")} → ${r.consequent.join("+")}` }));
  return (
    <Layout>
      <PageHeader title="Market basket" subtitle="Frequent itemsets and association rules">
        <div className="inline-flex rounded-md border border-border bg-card p-1 text-sm">
          {(["fpgrowth", "apriori", "compare"] as Algo[]).map((a) => (
            <button key={a} onClick={() => setAlgo(a)} className={`rounded px-3 py-1 ${algo === a ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{a === "fpgrowth" ? "FP-Growth" : a === "apriori" ? "Apriori" : "Compare"}</button>))}
        </div>
      </PageHeader>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Thresholds">
          <label className="block text-sm">Min support <span className="float-right font-mono">{pct(minSupport)}</span>
            <input type="range" min={0.01} max={0.3} step={0.005} value={minSupport} onChange={(e) => setMinSupport(+e.target.value)} className="mt-2 w-full accent-primary" /></label>
          <label className="mt-4 block text-sm">Min confidence <span className="float-right font-mono">{pct(minConfidence)}</span>
            <input type="range" min={0.1} max={0.95} step={0.05} value={minConfidence} onChange={(e) => setMinConfidence(+e.target.value)} className="mt-2 w-full accent-primary" /></label>
          <div className="mt-6 text-sm font-semibold">Bought together with</div>
          <select value={item} onChange={(e) => setPick(e.target.value)} className="mt-2 w-full rounded-md border border-input bg-card px-2 py-1.5 text-sm">{items.map((i) => <option key={i}>{i}</option>)}</select>
          <ul className="mt-3 space-y-1 text-sm">{together.length ? together.map((r) => (
            <li key={r.consequent.join()} className="flex justify-between gap-2"><span className="min-w-0 truncate">{r.consequent.join(" + ")}</span><span className="shrink-0 font-mono text-secondary">{pct(r.confidence)} · {r.lift.toFixed(2)}×</span></li>)) : <li className="text-muted-foreground">No rules for this item.</li>}</ul>
        </Panel>
        <Panel title="Rules: support vs confidence (size = lift)" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={300}><ScatterChart><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="support" name="Support %" type="number" fontSize={11} /><YAxis dataKey="confidence" name="Confidence %" type="number" fontSize={11} /><ZAxis dataKey="lift" range={[30, 300]} name="Lift" /><Tooltip /><Scatter data={scatter} fill="var(--primary)" fillOpacity={0.6} /></ScatterChart></ResponsiveContainer>
        </Panel>
      </div>
      <div className={`mt-4 grid gap-4 ${comparison ? "md:grid-cols-2" : ""}`}>
        <TelemetryBox title={`${mining.algorithm}.trace`} entries={{ "runtime ms": mining.ms, ...mining.trace, rules: rules.length }} />
        {comparison && <TelemetryBox title={`apriori.trace · ${(comparison.ms / (mining.ms || 1)).toFixed(1)}× FP-Growth time`} entries={{ "runtime ms": comparison.ms, ...comparison.trace, "same itemsets": comparison.itemsets.length === mining.itemsets.length }} />}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title={`Association rules (${rules.length})`}>
          <DataTable rows={rules} columns={[
            { header: "If", cell: (r) => r.antecedent.join(", ") }, { header: "Then", cell: (r) => r.consequent.join(", ") },
            { header: "Supp", numeric: true, cell: (r) => pct(r.support) }, { header: "Conf", numeric: true, cell: (r) => pct(r.confidence) },
            { header: "Lift", numeric: true, cell: (r) => r.lift.toFixed(2) }, { header: "Conv", numeric: true, cell: (r) => (Number.isFinite(r.conviction) ? r.conviction.toFixed(2) : "∞") },
          ]} />
        </Panel>
        <Panel title={`Frequent itemsets (${mining.itemsets.length})`}>
          <DataTable rows={mining.itemsets} columns={[
            { header: "Itemset", cell: (r) => r.items.join(", ") }, { header: "Size", numeric: true, cell: (r) => r.items.length },
            { header: "Count", numeric: true, cell: (r) => r.count }, { header: "Support", numeric: true, cell: (r) => pct(r.support) },
          ]} />
        </Panel>
      </div>
    </Layout>
  );
}
