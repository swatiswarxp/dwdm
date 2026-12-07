export function TelemetryBox({ title, entries }: { title: string; entries: Record<string, string | number | boolean> }) {
  return (
    <div className="rounded-lg border border-border bg-muted/50 p-4 font-mono text-xs">
      <div className="mb-2 font-semibold text-secondary">{"//"} {title}</div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
        {Object.entries(entries).map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="text-right">{typeof v === "number" ? (Number.isInteger(v) ? v : v.toFixed(2)) : String(v)}</dd></div>
        ))}
      </dl>
    </div>
  );
}
