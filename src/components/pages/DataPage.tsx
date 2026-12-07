import { useState, type ChangeEvent } from "react";
import { Download, RotateCcw, Sparkles, Upload } from "lucide-react";
import { useRetail } from "@/context/RetailContext";
import { Layout, PageHeader, Panel } from "@/components/Layout";
import { DataTable } from "@/components/DataTable";
import { downloadCSV, parseCustomersCSV, parseTransactionsCSV } from "@/lib/csv";
import { MINI_CUSTOMERS, MINI_TRANSACTIONS } from "@/lib/data";
import { fmtINR } from "./OverviewPage";

export function DataPage() {
  const { customers, transactions, customerSource, transactionSource, setCustomers, setTransactions, loadMini, reset } = useRetail();
  const [msg, setMsg] = useState<string[]>([]);
  const upload = (kind: "c" | "t") => async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return; const text = await f.text(); e.target.value = "";
    const res = kind === "c" ? parseCustomersCSV(text) : parseTransactionsCSV(text);
    if (kind === "c" && res.data.length >= 3) setCustomers(parseCustomersCSV(text).data, "uploaded");
    if (kind === "t" && res.data.length) setTransactions(parseTransactionsCSV(text).data, "uploaded");
    setMsg([`${f.name}: ${res.data.length} valid rows`, ...res.errors.slice(0, 5)]);
  };
  const btn = "inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm hover:bg-muted";
  return (
    <Layout>
      <PageHeader title="Data" subtitle="Upload your own CSVs or use the built-in datasets">
        <div className="flex flex-wrap gap-2"><button className={btn} onClick={loadMini}><Sparkles className="h-4 w-4" />Mini demo</button><button className={btn} onClick={reset}><RotateCcw className="h-4 w-4" />Reset</button></div>
      </PageHeader>
      {msg.length > 0 && <div className="mb-4 rounded-md border border-border bg-accent p-3 font-mono text-xs">{msg.map((m) => <div key={m}>{m}</div>)}</div>}
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title={`Customers · ${customers.length} rows · ${customerSource}`}>
          <p className="mb-3 text-xs text-muted-foreground">Columns: <code className="font-mono">customer_id, recency, frequency, monetary</code></p>
          <div className="mb-4 flex flex-wrap gap-2">
            <label className={`${btn} cursor-pointer`}><Upload className="h-4 w-4" />Upload CSV<input type="file" accept=".csv" className="hidden" onChange={upload("c")} /></label>
            <button className={btn} onClick={() => downloadCSV("sample_customers.csv", MINI_CUSTOMERS as unknown as Record<string, unknown>[])}><Download className="h-4 w-4" />Sample</button>
          </div>
          <DataTable rows={customers.slice(0, 10)} columns={[{ header: "customer_id", cell: (r) => r.customer_id }, { header: "recency", numeric: true, cell: (r) => r.recency }, { header: "frequency", numeric: true, cell: (r) => r.frequency }, { header: "monetary", numeric: true, cell: (r) => fmtINR(r.monetary) }]} />
        </Panel>
        <Panel title={`Transactions · ${transactions.length} rows · ${transactionSource}`}>
          <p className="mb-3 text-xs text-muted-foreground">Columns: <code className="font-mono">transaction_id, items</code> (items separated by ;)</p>
          <div className="mb-4 flex flex-wrap gap-2">
            <label className={`${btn} cursor-pointer`}><Upload className="h-4 w-4" />Upload CSV<input type="file" accept=".csv" className="hidden" onChange={upload("t")} /></label>
            <button className={btn} onClick={() => downloadCSV("sample_transactions.csv", MINI_TRANSACTIONS as unknown as Record<string, unknown>[])}><Download className="h-4 w-4" />Sample</button>
          </div>
          <DataTable rows={transactions.slice(0, 10)} columns={[{ header: "transaction_id", cell: (r) => <span className="font-mono">{r.transaction_id}</span> }, { header: "items", cell: (r) => r.items.join(", ") }]} />
        </Panel>
      </div>
    </Layout>
  );
}
