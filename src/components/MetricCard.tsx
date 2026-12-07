import type { LucideIcon } from "lucide-react";
export function MetricCard({ label, value, hint, icon: Icon }: { label: string; value: string; hint?: string; icon?: LucideIcon }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">{label}{Icon && <Icon className="h-4 w-4 text-primary" />}</div>
      <div className="mt-2 font-mono text-2xl font-semibold">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}
