import { Navigate, NavLink, Outlet } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Show, UserButton, useAuth, useClerk } from "@clerk/react";
import { ExternalLink, FolderTree, Gauge, Handshake, Inbox, Loader2, LogOut, Package, Settings, Users, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/site/Header";
import { apiGet, setAuthTokenGetter } from "@/lib/api";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Menu } from "lucide-react";

const LINKS = [
  { to: "/admin", label: "Dashboard", Icon: Gauge, id: "dashboard", end: true },
  { to: "/admin/products", label: "Products", Icon: Package, id: "products" },
  { to: "/admin/categories", label: "Categories", Icon: FolderTree, id: "categories" },
  { to: "/admin/leaders", label: "Leadership", Icon: UsersRound, id: "leaders" },
  { to: "/admin/dealers", label: "Dealer Applications", Icon: Handshake, id: "dealers" },
  { to: "/admin/enquiries", label: "Enquiries", Icon: Inbox, id: "enquiries" },
  { to: "/admin/site", label: "Website Content", Icon: Settings, id: "site" },
  { to: "/admin/users", label: "Users & Roles", Icon: Users, id: "users", adminOnly: true },
];

export function useMe() {
  return useQuery({ queryKey: ["admin", "me"], queryFn: () => apiGet<Me>("/me"), retry: 1 });
}

function SignOutButton({ className }: { className?: string }) {
  const { signOut } = useClerk();
  const qc = useQueryClient();
  return (
    <Button
      variant="ghost"
      className={className}
      data-testid="admin-sign-out-btn"
      onClick={async () => {
        setAuthTokenGetter(null);
        qc.removeQueries({ queryKey: ["admin"] });
        await signOut({ redirectUrl: "/" });
      }}
    >
      <LogOut className="h-4 w-4" /> Sign out
    </Button>
  );
}

function SidebarNav({ role }: { role: string }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Admin">
      {LINKS.filter((l) => !l.adminOnly || role === "admin").map(({ to, label, Icon, id, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          data-testid={`admin-nav-${id}`}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-200",
              isActive ? "bg-leaf text-forest-deep" : "text-[#A3CEB8] hover:bg-white/10 hover:text-white",
            )
          }
        >
          <Icon className="h-4 w-4" /> {label}
        </NavLink>
      ))}
    </nav>
  );
}

function AdminShell() {
  const { getToken } = useAuth();
  setAuthTokenGetter(() => getToken()); // idempotent; must be set before child queries fire
  const { data: me, isLoading, isError } = useMe();

  if (isLoading) {
    return <div className="grid min-h-screen place-items-center"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>;
  }
  if (isError || !me || !["admin", "editor"].includes(me.role)) {
    return (
      <div className="grid min-h-screen place-items-center bg-sand px-5" data-testid="admin-access-denied">
        <div className="max-w-md rounded-3xl border border-border bg-white p-8 text-center">
          <Logo className="justify-center" />
          <h1 className="mt-6 text-2xl font-bold text-forest">Access pending</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isError
              ? "We couldn't verify your account. Please refresh or sign in again."
              : `Your account (${me?.email || "signed in"}) does not have admin access yet. Ask an administrator to grant you a role.`}
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <NavLink to="/" className="inline-flex h-9 items-center rounded-lg border px-4 text-sm" data-testid="admin-denied-home">Back to website</NavLink>
            <SignOutButton />
          </div>
        </div>
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-forest-deep p-5">
      <Logo light />
      <p className="mt-2 mb-8 text-[10px] font-semibold uppercase tracking-[0.25em] text-leaf">Admin · {me.role}</p>
      <SidebarNav role={me.role} />
      <div className="mt-auto space-y-2 border-t border-white/10 pt-4">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 text-sm text-[#A3CEB8] hover:text-white" data-testid="admin-view-site">
          <ExternalLink className="h-4 w-4" /> View website
        </a>
        <p className="truncate px-3 text-xs text-[#A3CEB8]" data-testid="admin-user-email">{me.email}</p>
        <SignOutButton className="w-full justify-start text-[#A3CEB8] hover:bg-white/10 hover:text-white" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-sand lg:grid lg:grid-cols-[260px_1fr]" data-testid="admin-shell">
      <aside className="sticky top-0 hidden h-screen lg:block">{sidebar}</aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white/85 px-5 backdrop-blur-xl lg:justify-end">
          <Sheet>
            <SheetTrigger className="grid h-10 w-10 place-items-center rounded-lg bg-mist text-forest lg:hidden" aria-label="Open admin menu" data-testid="admin-mobile-menu-btn">
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-0 p-0">
              <SheetTitle className="sr-only">Admin menu</SheetTitle>
              {sidebar}
            </SheetContent>
          </Sheet>
          <UserButton />
        </header>
        <main className="mx-auto max-w-7xl p-5 sm:p-8">
          <Outlet context={me} />
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  return (
    <>
      <Show when="signed-in"><AdminShell /></Show>
      <Show when="signed-out"><Navigate to="/sign-in" replace /></Show>
    </>
  );
}
