import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminContextFn } from "@/lib/auth";

export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ location }) => {
    const access = await getAdminContextFn();

    if (access.status === "anonymous") {
      const next = `${location.pathname}${location.searchStr ?? ""}`;
      throw redirect({ href: `/entrar?redirect=${encodeURIComponent(next)}` });
    }

    if (access.status === "forbidden") {
      throw redirect({ href: "/cuenta?error=sin-permiso" });
    }

    return { admin: access.user };
  },
  component: AdminLayout,
});

function AdminLayout() {
  const { admin } = Route.useRouteContext();

  return (
    <AdminShell user={admin}>
      <Outlet />
    </AdminShell>
  );
}
