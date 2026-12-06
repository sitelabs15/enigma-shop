/**
 * Permisos del panel. El permiso especial `*` (dueño) incluye todos.
 * Esta lista debe coincidir con la columna `permissions` de public.roles.
 */
export const PERMISSIONS = {
  adminAccess: "admin.access",
  catalogRead: "catalog.read",
  catalogWrite: "catalog.write",
  ordersRead: "orders.read",
  ordersWrite: "orders.write",
  customersRead: "customers.read",
  customersWrite: "customers.write",
  paymentsRead: "payments.read",
  paymentsRefund: "payments.refund",
  usersRead: "users.read",
  usersWrite: "users.write",
  settingsRead: "settings.read",
  settingsWrite: "settings.write",
  reportsRead: "reports.read",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export function can(permissions: readonly string[] | undefined, permission: string): boolean {
  if (!permissions) return false;
  return permissions.includes("*") || permissions.includes(permission);
}

export function isStaff(permissions: readonly string[] | undefined): boolean {
  return can(permissions, PERMISSIONS.adminAccess);
}
