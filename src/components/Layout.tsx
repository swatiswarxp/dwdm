import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { BarChart3, BookOpen, Database, ShoppingBasket, Users } from "lucide-react";

const NAV = [
  { to: "/", label: "Overview", icon: BarChart3 }, { to: "/segments", label: "Segments", icon: Users },
  { to: "/basket", label: "Basket", icon: ShoppingBasket }, { to: "/data", label: "Data", icon: Database },
  { to: "/methodology", label: "Methodology", icon: BookOpen },
] as const;

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <aside className="border-b border-border bg-card md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:border-b-0 md:border-r">
        <div className="px-5 py-5">
          <div className="font-mono text-lg font-semibold tracking-tight">Cart<span className="text-primary">Lens</span></div>
          <div className="text-xs text-muted-foreground">Segmentation & basket mining</div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} activeOptions={{ exact: true }}
              className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
              activeProps={{ className: "bg-accent text-accent-foreground font-medium" }}>
              <Icon className="h-4 w-4" />{label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-5 md:p-8">{children}</main>
    </div>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0"><h1 className="text-2xl font-semibold tracking-tight">{title}</h1><p className="text-sm text-muted-foreground">{subtitle}</p></div>
      {children}
    </div>
  );
}
export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-border bg-card p-5 ${className}`}>
      {title && <h2 className="mb-4 text-sm font-semibold">{title}</h2>}{children}
    </section>
  );
}
