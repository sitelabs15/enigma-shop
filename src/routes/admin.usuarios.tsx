import { useMemo, useState } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { Loader2, Search, ShieldCheck, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  listRolesFn,
  listUsersFn,
  setUserActiveFn,
  setUserRoleFn,
  type AdminRoleRow,
  type AdminUserRow,
} from "@/lib/auth";
import { PERMISSIONS, can } from "@/lib/permissions";

export const Route = createFileRoute("/admin/usuarios")({
  beforeLoad: ({ context }) => {
    const admin = (context as { admin?: { role: { permissions: string[] } } }).admin;
    if (!admin || !can(admin.role.permissions, PERMISSIONS.usersRead)) {
      throw redirect({ href: "/admin" });
    }
  },
  loader: async () => {
    const [users, roles] = await Promise.all([listUsersFn(), listRolesFn()]);
    return { users, roles };
  },
  component: AdminUsersPage,
});

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" }).format(new Date(value));
}

function RoleBadge({ role }: { role: AdminRoleRow }) {
  return <Badge variant={role.level >= 80 ? "default" : "secondary"}>{role.label}</Badge>;
}

function AdminUsersPage() {
  const { users, roles } = Route.useLoaderData() as {
    users: AdminUserRow[];
    roles: AdminRoleRow[];
  };
  const { admin } = Route.useRouteContext() as unknown as {
    admin: { id: string; role: { permissions: string[]; level: number } };
  };
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  const canWrite = can(admin.role.permissions, PERMISSIONS.usersWrite);
  const roleById = useMemo(() => new Map(roles.map((role) => [role.id, role])), [roles]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return users;
    return users.filter((user) => {
      const haystack = [user.fullName ?? "", user.email ?? "", user.phone ?? "", user.roleLabel]
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [users, query]);

  async function changeRole(user: AdminUserRow, roleId: string) {
    if (roleId === user.roleId) return;
    setPending(`${user.id}:role`);
    try {
      const result = await setUserRoleFn({ data: { userId: user.id, roleId } });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`Rol de ${user.fullName || user.email || "usuario"} actualizado`);
      await router.invalidate();
    } finally {
      setPending(null);
    }
  }

  async function toggleActive(user: AdminUserRow) {
    setPending(`${user.id}:active`);
    try {
      const result = await setUserActiveFn({ data: { userId: user.id, active: !user.isActive } });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(user.isActive ? "Cuenta desactivada" : "Cuenta reactivada");
      await router.invalidate();
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-tech text-glow">EQUIPO</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-foreground">
            Usuarios y roles
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {users.length.toLocaleString("es-MX")} cuentas registradas. Los cambios se aplican al
            instante.
          </p>
        </div>

        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nombre, correo o rol"
            className="pl-9"
            aria-label="Buscar usuarios"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60">
        <div className="flex items-center gap-2 border-b border-border px-5 py-3 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 text-primary" />
          Seguridad: solo puedes modificar cuentas de nivel inferior al tuyo. El rol de dueño no se
          asigna desde el panel.
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Cuenta</th>
                <th className="px-5 py-3 font-medium">Teléfono</th>
                <th className="px-5 py-3 font-medium">Rol</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 font-medium">Alta</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-muted-foreground">
                    No hay usuarios que coincidan con la búsqueda.
                  </td>
                </tr>
              ) : (
                filtered.map((user) => {
                  const isSelf = user.id === admin.id;
                  const isOwner = user.roleId === "owner";
                  const currentRole = roleById.get(user.roleId);
                  const assignableRoles = roles.filter(
                    (role) =>
                      role.id !== "owner" &&
                      (isOwner || role.level < admin.role.level) &&
                      role.id !== user.roleId,
                  );
                  const canEdit = canWrite && !isSelf && !isOwner;
                  const busy = pending === `${user.id}:role` || pending === `${user.id}:active`;

                  return (
                    <tr key={user.id} className="border-b border-border/60 last:border-0">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 font-display text-sm font-semibold text-primary">
                            {(user.fullName || user.email || "?").charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">
                              {user.fullName || "Sin nombre"}
                              {isSelf ? (
                                <span className="ml-2 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                  TÚ
                                </span>
                              ) : null}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-3 text-muted-foreground">
                        {user.phone || "—"}
                      </td>

                      <td className="px-5 py-3">
                        {canEdit && currentRole ? (
                          <select
                            value={user.roleId}
                            disabled={busy}
                            onChange={(event) => void changeRole(user, event.target.value)}
                            className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-60"
                            aria-label={`Rol de ${user.email}`}
                          >
                            <option value={user.roleId}>{currentRole.label}</option>
                            {assignableRoles.map((role) => (
                              <option key={role.id} value={role.id}>
                                {role.label}
                              </option>
                            ))}
                          </select>
                        ) : currentRole ? (
                          <RoleBadge role={currentRole} />
                        ) : (
                          <Badge variant="outline">{user.roleLabel}</Badge>
                        )}
                      </td>

                      <td className="px-5 py-3">
                        <span
                          className={
                            user.isActive
                              ? "inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400"
                              : "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                          }
                        >
                          {user.isActive ? (
                            <UserCheck className="size-3.5" />
                          ) : (
                            <UserX className="size-3.5" />
                          )}
                          {user.isActive ? "Activa" : "Inactiva"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-3 text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-3 text-right">
                        {canEdit ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            onClick={() => void toggleActive(user)}
                          >
                            {busy ? <Loader2 className="animate-spin" /> : null}
                            {user.isActive ? "Desactivar" : "Reactivar"}
                          </Button>
                        ) : null}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
