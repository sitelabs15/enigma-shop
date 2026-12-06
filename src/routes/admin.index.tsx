import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Boxes,
  EyeOff,
  Package,
  PackageCheck,
  RefreshCw,
  Star,
  Users,
  ArrowUpRight,
} from "lucide-react";

import { formatMXN } from "@/components/site/primitives";
import { Badge } from "@/components/ui/badge";
import { getAdminOverviewFn } from "@/lib/auth";
import { PERMISSIONS, can } from "@/lib/permissions";

export const Route = createFileRoute("/admin/")({
  loader: async () => {
    const overview = await getAdminOverviewFn();
    return { overview };
  },
  component: AdminDashboard,
});

function formatDate(value: string | null | undefined) {
  if (!value) return "Sin datos";
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-2xl font-semibold text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function AdminDashboard() {
  const { overview } = Route.useLoaderData();
  const { admin } = Route.useRouteContext();
  const stats = overview.stats;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-tech text-glow">RESUMEN</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-foreground">
            Hola, {admin.fullName?.split(" ")[0] || "equipo"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Estado del catálogo y del equipo de la tienda.
          </p>
        </div>
        {can(admin.role.permissions, PERMISSIONS.usersRead) ? (
          <Link
            to="/admin/usuarios"
            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:border-brand hover:bg-navy/60"
          >
            <Users className="size-4" /> Gestionar usuarios
            <ArrowUpRight className="size-3.5 opacity-60" />
          </Link>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Productos activos"
          value={Number(stats?.active_products ?? 0).toLocaleString("es-MX")}
          hint="Visibles en la tienda"
          icon={Package}
        />
        <StatCard
          label="Con stock"
          value={Number(stats?.in_stock_products ?? 0).toLocaleString("es-MX")}
          hint="Disponibles para comprar"
          icon={PackageCheck}
        />
        <StatCard
          label="Ocultos"
          value={Number(stats?.hidden_products ?? 0).toLocaleString("es-MX")}
          hint="Ocultos manualmente"
          icon={EyeOff}
        />
        <StatCard
          label="Usuarios"
          value={overview.usersCount.toLocaleString("es-MX")}
          hint="Cuentas registradas"
          icon={Boxes}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <section className="overflow-hidden rounded-2xl border border-border bg-card/60">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="font-display text-lg font-semibold">Últimos cambios de catálogo</h2>
              <p className="text-xs text-muted-foreground">
                Productos actualizados por el sync de CVA o por ediciones manuales.
              </p>
            </div>
            <RefreshCw className="size-4 text-muted-foreground" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Producto</th>
                  <th className="px-5 py-3 font-medium">Precio</th>
                  <th className="px-5 py-3 font-medium">Stock</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                {overview.latestProducts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-muted-foreground">
                      Todavía no hay productos sincronizados.
                    </td>
                  </tr>
                ) : (
                  overview.latestProducts.map((product) => (
                    <tr key={product.id} className="border-b border-border/60 last:border-0">
                      <td className="max-w-[320px] px-5 py-3">
                        <p className="truncate font-medium text-foreground" title={product.name}>
                          {product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(product.updatedAt)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-muted-foreground">
                        {formatMXN(product.price)}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{product.stock}</td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge variant={product.stock > 0 ? "default" : "secondary"}>
                            {product.stock > 0 ? "Con stock" : "Agotado"}
                          </Badge>
                          {!product.isActive ? <Badge variant="outline">Inactivo</Badge> : null}
                          {product.isHidden ? <Badge variant="outline">Oculto</Badge> : null}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-2xl border border-border bg-card/60 p-5">
            <div className="flex items-center gap-2">
              <RefreshCw className="size-4 text-primary" />
              <h2 className="font-display text-lg font-semibold">Sincronización</h2>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Última actualización</dt>
                <dd className="mt-0.5 font-medium">{formatDate(stats?.last_synced_at)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Frecuencia</dt>
                <dd className="mt-0.5 font-medium">Cada hora a los :05 (UTC)</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Destacados</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
                  <Star className="size-3.5 text-primary" />
                  {Number(stats?.featured_products ?? 0).toLocaleString("es-MX")} productos
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-border bg-card/60 p-5">
            <h2 className="font-display text-lg font-semibold">Siguientes pasos</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>· Carrito persistente y checkout</li>
              <li>· Pedidos y pagos con Mercado Pago</li>
              <li>· Edición de productos y precios</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
