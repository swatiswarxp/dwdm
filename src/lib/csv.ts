import type { CustomerRecord, TransactionRecord } from "@/types/retail";

function rows(text: string): string[][] {
  return text.trim().split(/\r?\n/).filter(Boolean).map((l) => {
    const out: string[] = []; let cur = ""; let q = false;
    for (const ch of l) {
      if (ch === '"') q = !q; else if (ch === "," && !q) { out.push(cur.trim()); cur = ""; } else cur += ch;
    }
    out.push(cur.trim()); return out;
  });
}

export function parseCustomersCSV(text: string): { data: CustomerRecord[]; errors: string[] } {
  const [head, ...body] = rows(text); const errors: string[] = [];
  const h = (head ?? []).map((c) => c.toLowerCase());
  const idx = ["customer_id", "recency", "frequency", "monetary"].map((c) => h.indexOf(c));
  if (idx.some((i) => i < 0)) return { data: [], errors: ["Header must include customer_id, recency, frequency, monetary"] };
  const data: CustomerRecord[] = [];
  body.forEach((r, n) => {
    const [a, b, c, d] = idx.map((i) => r[i] ?? "");
    const rec = Number(b), f = Number(c), m = Number(d);
    if (!a || [rec, f, m].some((v) => !Number.isFinite(v) || v < 0)) errors.push(`Row ${n + 2}: invalid values`);
    else data.push({ customer_id: a, recency: rec, frequency: f, monetary: m });
  });
  if (data.length < 3) errors.push("Need at least 3 valid customers");
  return { data, errors };
}

/** Accepts transaction_id,items with items separated by ";" or "|". */
export function parseTransactionsCSV(text: string): { data: TransactionRecord[]; errors: string[] } {
  const [head, ...body] = rows(text); const errors: string[] = [];
  const h = (head ?? []).map((c) => c.toLowerCase());
  const ti = h.indexOf("transaction_id"), ii = h.indexOf("items");
  if (ti < 0 || ii < 0) return { data: [], errors: ["Header must include transaction_id, items"] };
  const data: TransactionRecord[] = [];
  body.forEach((r, n) => {
    const id = r[ti] ?? ""; const items = [...new Set((r[ii] ?? "").split(/[;|]/).map((s) => s.trim().toLowerCase()).filter(Boolean))];
    if (!id || !items.length) errors.push(`Row ${n + 2}: missing id or items`); else data.push({ transaction_id: id, items });
  });
  if (!data.length) errors.push("No valid transactions");
  return { data, errors };
}

const esc = (v: unknown) => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export function toCSV(data: Record<string, unknown>[]): string {
  if (!data.length) return "";
  const keys = Object.keys(data[0]!);
  return [keys.join(","), ...data.map((r) => keys.map((k) => esc(Array.isArray(r[k]) ? (r[k] as unknown[]).join(";") : r[k])).join(","))].join("\n");
}
export function downloadCSV(filename: string, data: Record<string, unknown>[]) {
  const url = URL.createObjectURL(new Blob([toCSV(data)], { type: "text/csv" }));
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}
