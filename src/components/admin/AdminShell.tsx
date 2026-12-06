import { useState, type ReactNode } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Store,
  Users,
  X,
} from "lucide-react";

import { Logo } from "@/components/site/primitives";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";
import { signOutFn, type AuthUser } from "@/lib/auth";
import { PERMISSIONS, can } from "@/lib/permissions";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  to?: "/admin" | "/admin/usuarios";
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
  soon?: boolean;
  exact?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Panel",
    to: "/admin",
    icon: LayoutDashboard,
    permission: PERMISSIONS.adminAccess,
    exact: true,
  },
  { label: "Usuarios", to: "/admin/usuarios", icon: Users, permission: PERMISSIONS.usersRead },
  { label: "Productos", icon: Package, permission: PERMISSIONS.catalogRead, soon: true },
  { label: "Pedidos", icon: ShoppingBag, permission: PERMISSIONS.ordersRead, soon: true },
  { label: "Ajustes", icon: Settings, permission: PERMISSIONS.settingsRead, soon: true },
];

function SidebarContent({ user, onNavigate }: { user: AuthUser; onNavigate?: () => void }) {
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  async function signOut() {
    await signOutFn();
    await router.invalidate();
    window.location.assign("/");
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-border px-5">
        <Link to="/" aria-label="Enigma Shop inicio" onClick={onNavigate}>
          <Logo />
        </Link>
        <span className="rounded-md border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-widest text-primary">
          ADMIN
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        <p className="px-3 pb-2 pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Operación
        </p>
        {NAV_ITEMS.filter(
          (item) => !item.permission || can(user.role.permissions, item.permission),
        ).map((item) => {
          const Icon = item.icon;
          if (item.soon || !item.to) {
            return (
              <span
                key={item.label}
                className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground/50"
                title="Disponible en una siguiente fase"
              >
                <Icon className="size-4" />
                <span className="flex-1">{item.label}</span>
                <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground/70">
                  PRONTO
                </span>
              </span>
            );
          }
          const isActive = item.exact
            ? pathname === item.to
            : pathname === item.to || pathname.startsWith(`${item.to}/`);
          return (
            <Link
              key={item.label}
              to={item.to}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-navy/60 hover:text-foreground",
                isActive && "border-primary/20 bg-primary/10 text-primary",
              )}
            >
              <Icon className="size-4" />
              <span className="flex-1">{item.label}</span>
              <ChevronRight className="size-3.5 opacity-40" />
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-border p-3">
        <div className="flex items-center gap-3 rounded-xl bg-navy/40 px-3 py-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 font-display text-sm font-semibold text-primary">
            {(user.fullName || user.email || "?").charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {user.fullName || "Sin nombre"}
            </p>
            <p className="truncate text-xs text-muted-foreground">{user.role.label}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="flex-1 justify-start gap-2">
            <Link to="/" onClick={onNavigate}>
              <Store /> Ver tienda
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={signOut}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <LogOut />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function AdminShell({ user, children }: { user: AuthUser; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-card/50 backdrop-blur-xl lg:block">
        <SidebarContent user={user} />
      </aside>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Cerrar menú"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-border bg-card shadow-2xl">
            <SidebarContent user={user} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl lg:px-8">
          <button
            onClick={() => setOpen(true)}
            aria-label="Abrir menú"
            className="rounded-lg p-2 text-muted-foreground hover:bg-navy/60 hover:text-foreground lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>

          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Panel de administración
            </p>
            <p className="truncate text-sm font-medium text-foreground">
              {user.fullName || user.email}
            </p>
          </div>

          <Link
            to="/"
            className={cn(
              "hidden items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-brand hover:text-foreground sm:flex",
            )}
          >
            <ArrowLeft className="size-3.5" /> Volver a la tienda
          </Link>
          <ThemeToggle size="md" />
        </header>

        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
