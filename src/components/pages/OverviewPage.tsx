import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { IndianRupee, Download, ShoppingCart, Users, Link2 } from "lucide-react";
import { useRetail } from "@/context/RetailContext";
import { Layout, PageHeader, Panel } from "@/components/Layout";
import { MetricCard } from "@/components/MetricCard";
import { downloadCSV } from "@/lib/csv";

export const fmtINR = (v: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v);
export const fmtINRShort = (v: number) =>
  v >= 1e7 ? `₹${(v / 1e7).toFixed(1)}Cr` : v >= 1e5 ? `₹${(v / 1e5).toFixed(1)}L` : v >= 1e3 ? `₹${Math.round(v / 1e3)}k` : `₹${Math.round(v)}`;

export function OverviewPage() {
  const { customers, transactions, kmeans, mining, rules } = useRetail();
  const revenue = customers.reduce((s, c) => s + c.monetary, 0);
  const segs = [...kmeans.clusters].sort((a, b) => b.revenue - a.revenue);
  const top = mining.itemsets.filter((s) => s.items.length === 1).slice(0, 10).map((s) => ({ item: s.items[0], support: +(s.support * 100).toFixed(1) }));
  const best = segs[0]; const rule = rules[0];
  const avgBasket = transactions.reduce((s, t) => s + t.items.length, 0) / (transactions.length || 1);
  return (
    <Layout>
      <PageHeader title="Overview" subtitle="Snapshot of customer value and basket behaviour">
        <button onClick={() => downloadCSV("retailiq_segments.csv", kmeans.customers.map(({ z: _z, ...c }) => c))} className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"><Download className="h-4 w-4" />Export segments CSV</button>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Customers" value={customers.length.toLocaleString("en-IN")} hint={`${kmeans.k} segments`} icon={Users} />
        <MetricCard label="Revenue" value={fmtINR(revenue)} hint={`${fmtINR(revenue / (customers.length || 1))} per customer`} icon={IndianRupee} />
        <MetricCard label="Transactions" value={transactions.length.toLocaleString("en-IN")} hint={`${avgBasket.toFixed(1)} items / basket`} icon={ShoppingCart} />
        <MetricCard label="Rules" value={String(rules.length)} hint={`${mining.itemsets.length} frequent itemsets`} icon={Link2} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Revenue by segment">
          <ResponsiveContainer width="100%" height={260}><BarChart data={segs}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="segment" fontSize={11} /><YAxis fontSize={11} width={64} tickFormatter={fmtINRShort} /><Tooltip formatter={(v: number) => fmtINR(v)} /><Bar dataKey="revenue" fill="var(--primary)" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer>
        </Panel>
        <Panel title="Top 10 items (support %)">
          <ResponsiveContainer width="100%" height={260}><BarChart data={top} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis type="number" fontSize={11} /><YAxis type="category" dataKey="item" width={90} fontSize={11} /><Tooltip /><Bar dataKey="support" fill="var(--secondary)" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer>
        </Panel>
      </div>
      <Panel title="Insights" className="mt-4">
        <ul className="grid gap-3 text-sm md:grid-cols-3">
          <li className="rounded-md bg-muted/60 p-3">{best ? <><b>{best.segment}</b> drive {((best.revenue / (revenue || 1)) * 100).toFixed(0)}% of revenue with only {best.size} customers.</> : "No segments yet."}</li>
          <li className="rounded-md bg-muted/60 p-3">{rule ? <>Buying <b>{rule.antecedent.join(" + ")}</b> makes <b>{rule.consequent.join(" + ")}</b> {rule.lift.toFixed(1)}× more likely.</> : "No rules at current thresholds."}</li>
          <li className="rounded-md bg-muted/60 p-3">{top[0] ? <><b>{top[0].item}</b> appears in {top[0].support}% of baskets — the strongest traffic driver.</> : "No frequent items."}</li>
        </ul>
      </Panel>
    </Layout>
  );
}