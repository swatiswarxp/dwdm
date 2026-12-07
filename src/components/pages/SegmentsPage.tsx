import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis, ReferenceDot } from "recharts";
import { useRetail } from "@/context/RetailContext";
import { Layout, PageHeader, Panel } from "@/components/Layout";
import { TelemetryBox } from "@/components/TelemetryBox";
import { DataTable } from "@/components/DataTable";
import { fmtINR, fmtINRShort } from "./OverviewPage";
import { actionFor } from "@/lib/segments";
import { SegmentPredictor } from "@/components/SegmentPredictor";

export const PALETTE = ["#1D4ED8", "#0F766E", "#B45309", "#9333EA", "#DC2626", "#0891B2", "#65A30D", "#475569"];

export function SegmentsPage() {
  const { k, setK, kmeans, elbowData, silhouetteData, customers } = useRetail();
  const totalRevenue = kmeans.clusters.reduce((s, c) => s + c.revenue, 0) || 1;
  const profileRows = [...kmeans.clusters].sort((a, b) => b.revenue - a.revenue);
  return (
    <Layout>
      <PageHeader title="Customer segments" subtitle="K-Means clustering on standardized RFM features">
        <label className="flex items-center gap-3 text-sm">k = <span className="font-mono font-semibold">{k}</span>
          <input type="range" min={2} max={Math.min(8, customers.length)} value={k} onChange={(e) => setK(+e.target.value)} className="w-40 accent-primary" /></label>
      </PageHeader>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Elbow (WCSS by k)">
          <ResponsiveContainer width="100%" height={240}><LineChart data={elbowData}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="k" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Line dataKey="wcss" stroke="var(--primary)" strokeWidth={2} />{elbowData.filter((d) => d.k === k).map((d) => <ReferenceDot key={d.k} x={d.k} y={d.wcss} r={6} fill="var(--secondary)" />)}</LineChart></ResponsiveContainer>
        </Panel>
        <Panel title="Recency vs monetary" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={240}><ScatterChart><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="recency" name="Recency (days)" type="number" fontSize={11} /><YAxis dataKey="monetary" name="Monetary" type="number" fontSize={11} width={64} tickFormatter={fmtINRShort} /><ZAxis range={[20, 20]} /><Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(v, name) => (name === "Monetary" ? fmtINR(Number(v)) : v)} />
            <Scatter data={kmeans.customers}>{kmeans.customers.map((c) => <Cell key={c.customer_id} fill={PALETTE[c.cluster % PALETTE.length]} fillOpacity={0.7} />)}</Scatter></ScatterChart></ResponsiveContainer>
        </Panel>
      </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Silhouette score by k (higher is better)">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={silhouetteData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="k" fontSize={11} />
              <YAxis fontSize={11} domain={[0, 1]} />
              <Tooltip />
              <Bar dataKey="silhouette" radius={[4, 4, 0, 0]}>
                {silhouetteData.map((d) => <Cell key={d.k} fill={d.k === k ? "var(--secondary)" : "var(--primary)"} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Segment profile and recommended action" className="lg:col-span-2">
          <DataTable rows={profileRows} columns={[
            { header: "Segment", cell: (r) => <b>{r.segment}</b> },
            { header: "Customers", numeric: true, cell: (r) => r.size },
            { header: "Customer %", numeric: true, cell: (r) => `${((r.size / (customers.length || 1)) * 100).toFixed(1)}%` },
            { header: "Revenue %", numeric: true, cell: (r) => `${((r.revenue / totalRevenue) * 100).toFixed(1)}%` },
            { header: "Recommended action", cell: (r) => <span className="text-xs">{actionFor(r.segment)}</span> },
          ]} />
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kmeans.clusters.map((c) => (
          <div key={c.cluster} className="rounded-lg border border-border bg-card p-4" style={{ borderTop: `3px solid ${PALETTE[c.cluster % PALETTE.length]}` }}>
            <div className="font-semibold">{c.segment}</div><div className="text-xs text-muted-foreground">{c.size} customers · {fmtINR(c.revenue)}</div>
            <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs"><div><div className="text-muted-foreground">R</div>{c.avgRecency.toFixed(0)}d</div><div><div className="text-muted-foreground">F</div>{c.avgFrequency.toFixed(1)}</div><div><div className="text-muted-foreground">M</div>{fmtINR(c.avgMonetary)}</div></div>
          </div>))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <TelemetryBox title="kmeans.trace" entries={{ k: kmeans.k, iterations: kmeans.iterations, converged: kmeans.converged, wcss: kmeans.wcss, "runtime ms": kmeans.ms, "final shift": kmeans.trace.at(-1)?.shift ?? 0, init: "k-means++", scaling: "z-score" }} />
        <Panel title="Customers" className="lg:col-span-2">
          <DataTable rows={kmeans.customers} columns={[
            { header: "ID", cell: (r) => <span className="font-mono">{r.customer_id}</span> },
            { header: "Segment", cell: (r) => <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: PALETTE[r.cluster % PALETTE.length] }} />{r.segment}</span> },
            { header: "Recency", numeric: true, cell: (r) => r.recency }, { header: "Frequency", numeric: true, cell: (r) => r.frequency }, { header: "Monetary", numeric: true, cell: (r) => fmtINR(r.monetary) },
          ]} />
        </Panel>
      </div>
      <SegmentPredictor />
    </Layout>
  );
}
