import { useState, type ReactNode } from "react";
export interface Column<T> { header: string; cell: (row: T) => ReactNode; numeric?: boolean }
export function DataTable<T>({ rows, columns, pageSize = 10 }: { rows: T[]; columns: Column<T>[]; pageSize?: number }) {
  const [page, setPage] = useState(0); const pages = Math.max(1, Math.ceil(rows.length / pageSize)); const p = Math.min(page, pages - 1);
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
            {columns.map((c) => <th key={c.header} className={`px-3 py-2 font-medium ${c.numeric ? "text-right" : ""}`}>{c.header}</th>)}
          </tr></thead>
          <tbody>{rows.slice(p * pageSize, (p + 1) * pageSize).map((r, i) => (
            <tr key={i} className="border-b border-border/60 last:border-0">
              {columns.map((c) => <td key={c.header} className={`px-3 py-2 ${c.numeric ? "text-right font-mono" : ""}`}>{c.cell(r)}</td>)}
            </tr>))}
            {!rows.length && <tr><td colSpan={columns.length} className="px-3 py-6 text-center text-muted-foreground">No rows</td></tr>}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="mt-3 flex items-center justify-end gap-2 text-xs text-muted-foreground">
          <button className="rounded border border-border px-2 py-1 disabled:opacity-40" disabled={p === 0} onClick={() => setPage(p - 1)}>Prev</button>
          <span className="font-mono">{p + 1} / {pages}</span>
          <button className="rounded border border-border px-2 py-1 disabled:opacity-40" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>Next</button>
        </div>)}
    </div>
  );
}
