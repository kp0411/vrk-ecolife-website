import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FolderTree, Handshake, Inbox, Package } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { apiGet } from "@/lib/api";
import type { ContactEnquiry, DealerApplication, Stats } from "@/lib/types";
import { AdminPageHeader, StatusBadge, fmtDate } from "@/pages/admin/shared";

export default function Dashboard() {
  const { data: s } = useQuery({ queryKey: ["admin", "stats"], queryFn: () => apiGet<Stats>("/admin/stats") });
  const { data: dealers } = useQuery({ queryKey: ["admin", "dealers"], queryFn: () => apiGet<DealerApplication[]>("/admin/dealers") });
  const { data: enquiries } = useQuery({ queryKey: ["admin", "enquiries"], queryFn: () => apiGet<ContactEnquiry[]>("/admin/enquiries") });

  const kpis = [
    { label: "Products", value: s?.products, sub: `${s?.categories ?? "–"} categories`, Icon: Package, to: "/admin/products", id: "products" },
    { label: "Dealer applications", value: s?.dealers_total, sub: `${s?.dealers_new ?? "–"} new`, Icon: Handshake, to: "/admin/dealers", id: "dealers" },
    { label: "Customer enquiries", value: s?.enquiries_total, sub: `${s?.enquiries_new ?? "–"} new`, Icon: Inbox, to: "/admin/enquiries", id: "enquiries" },
    { label: "Leadership profiles", value: s?.leaders, sub: "on About page", Icon: FolderTree, to: "/admin/leaders", id: "leaders" },
  ];
  const monthly = (s?.monthly ?? []).map((m) => ({
    ...m,
    label: new Date(`${m.month}-01T00:00:00`).toLocaleString("en-IN", { month: "short", year: "2-digit" }),
  }));

  return (
    <div className="space-y-8" data-testid="admin-dashboard">
      <AdminPageHeader title="Dashboard" sub="Overview of your catalogue and incoming business." testid="admin-dashboard" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, sub, Icon, to, id }) => (
          <Link key={id} to={to} className="rounded-3xl border border-border bg-white p-6 transition-shadow hover:shadow-[0_12px_32px_rgba(7,91,53,0.10)]" data-testid={`kpi-${id}`}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-mist text-brand"><Icon className="h-4 w-4" /></span>
            </div>
            <p className="mt-3 font-heading text-4xl font-extrabold text-forest" data-testid={`kpi-${id}-value`}>{value ?? "–"}</p>
            <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
          </Link>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-5">
        <div className="rounded-3xl border border-border bg-white p-6 xl:col-span-3" data-testid="chart-monthly">
          <h2 className="font-heading text-lg font-bold text-forest">Enquiries – last 6 months</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2EADE" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="dealers" name="Dealer applications" fill="#168B45" radius={[6, 6, 0, 0]} />
                <Bar dataKey="enquiries" name="Enquiries" fill="#F28C28" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-white p-6 xl:col-span-2" data-testid="chart-categories">
          <h2 className="font-heading text-lg font-bold text-forest">Products by category</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={s?.products_by_category ?? []} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="label" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Products" fill="#8CC63E" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {[
          { title: "Latest dealer applications", to: "/admin/dealers", id: "dealers", rows: (dealers ?? []).slice(0, 5).map((d) => ({ id: d.id, a: d.full_name, b: `${d.firm_name} · ${d.city}, ${d.state}`, at: d.created_at, status: d.status })) },
          { title: "Latest enquiries", to: "/admin/enquiries", id: "enquiries", rows: (enquiries ?? []).slice(0, 5).map((e) => ({ id: e.id, a: e.name, b: e.product || e.subject || e.message.slice(0, 50), at: e.created_at, status: e.status })) },
        ].map((block) => (
          <div key={block.id} className="rounded-3xl border border-border bg-white p-6" data-testid={`recent-${block.id}`}>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-forest">{block.title}</h2>
              <Link to={block.to} className="text-sm font-semibold text-brand" data-testid={`recent-${block.id}-view-all`}>View all</Link>
            </div>
            <ul className="mt-4 divide-y divide-border">
              {block.rows.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-forest">{r.a}</p>
                    <p className="truncate text-xs text-muted-foreground">{r.b} · {fmtDate(r.at)}</p>
                  </div>
                  <StatusBadge status={r.status} />
                </li>
              ))}
              {block.rows.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">Nothing yet.</li>}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
