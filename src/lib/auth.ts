import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { PERMISSIONS, can } from "./permissions";

/* ────────────────────────────────────────────────
   Tipos compartidos
──────────────────────────────────────────────── */
export interface AuthRole {
  id: string;
  label: string;
  level: number;
  permissions: string[];
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: string | null;
  role: AuthRole;
}

export type AdminAccessResult =
  | { status: "anonymous" }
  | { status: "forbidden"; user: AuthUser }
  | { status: "ok"; user: AuthUser };

const PROFILE_SELECT =
  "id,email,full_name,phone,is_active,created_at,role:roles(id,label,level,permissions)";

interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  is_active: boolean;
  created_at: string | null;
  role: AuthRole | AuthRole[] | null;
}

const FALLBACK_ROLE: AuthRole = {
  id: "cliente",
  label: "Cliente",
  level: 10,
  permissions: [],
};

/* ────────────────────────────────────────────────
   Helpers internos
──────────────────────────────────────────────── */
async function getDb(): Promise<SupabaseClient> {
  const { createSupabaseServerClient } = await import("./supabase-server");
  return createSupabaseServerClient();
}

async function loadAuthUser(db: SupabaseClient): Promise<AuthUser | null> {
  const {
    data: { user },
    error,
  } = await db.auth.getUser();

  if (error || !user) return null;

  const { data } = await db.from("profiles").select(PROFILE_SELECT).eq("id", user.id).maybeSingle();
  const profile = data as unknown as ProfileRow | null;

  if (profile && !profile.is_active) return null;

  const role = Array.isArray(profile?.role) ? profile?.role[0] : profile?.role;

  return {
    id: user.id,
    email: profile?.email ?? user.email ?? "",
    fullName: profile?.full_name ?? null,
    phone: profile?.phone ?? null,
    isActive: profile?.is_active ?? true,
    createdAt: profile?.created_at ?? user.created_at ?? null,
    role: role ?? FALLBACK_ROLE,
  };
}

async function requirePermission(permission: string) {
  const db = await getDb();
  const user = await loadAuthUser(db);
  if (!user) {
    return { ok: false as const, error: "Inicia sesión para continuar." };
  }
  if (!can(user.role.permissions, permission)) {
    return { ok: false as const, error: "No tienes permiso para esta acción." };
  }
  return { ok: true as const, db, user };
}

function translateAuthError(message: string | undefined): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login credentials")) return "Correo o contraseña incorrectos.";
  if (m.includes("email not confirmed"))
    return "Confirma tu correo antes de entrar. Revisa tu bandeja.";
  if (m.includes("user already registered") || m.includes("already been registered")) {
    return "Ya existe una cuenta con ese correo.";
  }
  if (m.includes("password should be at least"))
    return "La contraseña debe tener al menos 8 caracteres.";
  if (m.includes("password is too weak"))
    return "La contraseña es demasiado débil. Usa una más larga.";
  if (m.includes("rate limit") || m.includes("too many")) {
    return "Demasiados intentos. Espera un momento e inténtalo de nuevo.";
  }
  if (m.includes("signups not allowed")) return "El registro está deshabilitado por el momento.";
  if (m.includes("unable to validate email") || (m.includes("email") && m.includes("is invalid"))) {
    return "Ese correo no es válido. Revisa que el dominio esté bien escrito.";
  }
  if (m.includes("error sending confirmation email")) {
    return "No pudimos enviar el correo de confirmación. Inténtalo más tarde o escríbenos por WhatsApp.";
  }
  return "No se pudo completar la operación. Inténtalo de nuevo.";
}

const emailField = z.string().trim().toLowerCase().email("Correo inválido").max(320);
const passwordField = z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(200);
const phoneField = z
  .string()
  .trim()
  .max(30)
  .regex(/^[0-9+()\-\s]*$/, "Teléfono inválido");

/* ────────────────────────────────────────────────
   Sesión
──────────────────────────────────────────────── */
export const getAuthContextFn = createServerFn({ method: "GET" }).handler(async () => {
  const db = await getDb();
  return await loadAuthUser(db);
});

/** Devuelve el estado del acceso al panel sin lanzar errores. */
export const getAdminContextFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminAccessResult> => {
    const db = await getDb();
    const user = await loadAuthUser(db);
    if (!user) return { status: "anonymous" };
    if (!can(user.role.permissions, PERMISSIONS.adminAccess)) {
      return { status: "forbidden", user };
    }
    return { status: "ok", user };
  },
);

export const signInFn = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ email: emailField, password: z.string().min(1).max(200) }).parse(input),
  )
  .handler(async ({ data }) => {
    const db = await getDb();
    const { data: auth, error } = await db.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error || !auth.user) {
      return { ok: false as const, error: translateAuthError(error?.message) };
    }

    const user = await loadAuthUser(db);
    if (!user) {
      await db.auth.signOut();
      return {
        ok: false as const,
        error: "Tu cuenta está desactivada. Contacta al administrador de la tienda.",
      };
    }

    return { ok: true as const, user };
  });

export const signUpFn = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        email: emailField,
        password: passwordField,
        fullName: z.string().trim().min(2, "Escribe tu nombre").max(120),
        phone: z
          .string()
          .trim()
          .min(7, "Escribe tu teléfono")
          .max(30)
          .regex(/^[0-9+()\-\s]*$/, "Teléfono inválido"),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const db = await getDb();
    const { getRequestUrl } = await import("@tanstack/react-start/server");

    let origin = "";
    try {
      origin = getRequestUrl().origin;
    } catch {
      origin = "";
    }

    const { data: result, error } = await db.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.fullName, phone: data.phone },
        ...(origin ? { emailRedirectTo: `${origin}/entrar?confirmado=1` } : {}),
      },
    });

    if (error) {
      return { ok: false as const, error: translateAuthError(error.message) };
    }

    return { ok: true as const, needsConfirmation: !result.session };
  });

export const signOutFn = createServerFn({ method: "POST" }).handler(async () => {
  const db = await getDb();
  await db.auth.signOut();
  return { ok: true as const };
});

export const updateProfileFn = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        fullName: z.string().trim().max(120),
        phone: phoneField,
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const db = await getDb();
    const user = await loadAuthUser(db);
    if (!user) return { ok: false as const, error: "Inicia sesión para continuar." };

    const { error } = await db
      .from("profiles")
      .update({
        full_name: data.fullName.trim() || null,
        phone: data.phone.trim() || null,
      })
      .eq("id", user.id);

    if (error) return { ok: false as const, error: "No se pudo guardar el perfil." };
    return { ok: true as const };
  });

export const changePasswordFn = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        currentPassword: z.string().min(1, "Escribe tu contraseña actual").max(200),
        newPassword: passwordField,
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const db = await getDb();
    const user = await loadAuthUser(db);
    if (!user) return { ok: false as const, error: "Inicia sesión para continuar." };

    const { error: reauthError } = await db.auth.signInWithPassword({
      email: user.email,
      password: data.currentPassword,
    });
    if (reauthError) {
      return { ok: false as const, error: "La contraseña actual no es correcta." };
    }

    const { error } = await db.auth.updateUser({ password: data.newPassword });
    if (error) {
      return { ok: false as const, error: translateAuthError(error.message) };
    }
    return { ok: true as const };
  });

/* ────────────────────────────────────────────────
   Administración
──────────────────────────────────────────────── */
export interface AdminOverview {
  stats: {
    active_products: number;
    in_stock_products: number;
    hidden_products: number;
    featured_products: number;
    last_synced_at: string | null;
  } | null;
  usersCount: number;
  latestProducts: {
    id: string;
    name: string;
    price: number;
    stock: number;
    isActive: boolean;
    isHidden: boolean;
    updatedAt: string;
  }[];
}

export const getAdminOverviewFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminOverview> => {
    const auth = await requirePermission(PERMISSIONS.adminAccess);
    if (!auth.ok) throw new Error(auth.error);

    const { db } = auth;

    const [statsResult, usersResult, latestResult] = await Promise.all([
      db.from("admin_catalog_stats").select("*").maybeSingle(),
      db.from("profiles").select("id", { count: "exact", head: true }),
      db
        .from("products")
        .select(
          "id,name,price_override,price_mxn,stock_raw,stock_central,stock_sold,is_active,is_hidden,updated_at",
        )
        .order("updated_at", { ascending: false })
        .limit(5),
    ]);

    const stats = statsResult.data as unknown as AdminOverview["stats"];

    const latestProducts = (
      (latestResult.data ?? []) as unknown as {
        id: string;
        name: string;
        price_override: number | null;
        price_mxn: number;
        stock_raw: number;
        stock_central: number;
        stock_sold: number;
        is_active: boolean;
        is_hidden: boolean;
        updated_at: string;
      }[]
    ).map((row) => ({
      id: row.id,
      name: row.name,
      price: Number(row.price_override ?? row.price_mxn),
      stock: Math.max(
        Number(row.stock_raw ?? 0) + Number(row.stock_central ?? 0) - Number(row.stock_sold ?? 0),
        0,
      ),
      isActive: row.is_active,
      isHidden: row.is_hidden,
      updatedAt: row.updated_at,
    }));

    return {
      stats: stats ?? null,
      usersCount: usersResult.count ?? 0,
      latestProducts,
    };
  },
);

export interface AdminUserRow {
  id: string;
  email: string | null;
  fullName: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: string | null;
  roleId: string;
  roleLabel: string;
  roleLevel: number;
}

export const listUsersFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminUserRow[]> => {
    const auth = await requirePermission(PERMISSIONS.usersRead);
    if (!auth.ok) throw new Error(auth.error);

    const { data, error } = await auth.db
      .from("profiles")
      .select("id,email,full_name,phone,is_active,created_at,role:roles(id,label,level)")
      .order("created_at", { ascending: true })
      .limit(1000);

    if (error) throw new Error("No se pudieron cargar los usuarios.");

    return (
      (data ?? []) as unknown as {
        id: string;
        email: string | null;
        full_name: string | null;
        phone: string | null;
        is_active: boolean;
        created_at: string | null;
        role:
          | { id: string; label: string; level: number }
          | { id: string; label: string; level: number }[]
          | null;
      }[]
    ).map((row) => {
      const role = Array.isArray(row.role) ? row.role[0] : row.role;
      return {
        id: row.id,
        email: row.email,
        fullName: row.full_name,
        phone: row.phone,
        isActive: row.is_active,
        createdAt: row.created_at,
        roleId: role?.id ?? "cliente",
        roleLabel: role?.label ?? "Cliente",
        roleLevel: role?.level ?? 10,
      };
    });
  },
);

export interface AdminRoleRow {
  id: string;
  label: string;
  level: number;
}

export const listRolesFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminRoleRow[]> => {
    const auth = await requirePermission(PERMISSIONS.usersRead);
    if (!auth.ok) throw new Error(auth.error);

    const { data, error } = await auth.db
      .from("roles")
      .select("id,label,level")
      .order("level", { ascending: false });

    if (error) throw new Error("No se pudieron cargar los roles.");
    return (data ?? []) as AdminRoleRow[];
  },
);

const userIdField = z.string().uuid("Usuario inválido");

export const setUserRoleFn = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        userId: userIdField,
        roleId: z.string().trim().min(1).max(40),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const auth = await requirePermission(PERMISSIONS.usersWrite);
    if (!auth.ok) return { ok: false as const, error: auth.error };

    if (data.userId === auth.user.id) {
      return { ok: false as const, error: "No puedes cambiar tu propio rol." };
    }
    if (data.roleId === "owner") {
      return { ok: false as const, error: "El rol de dueño no se asigna desde el panel." };
    }

    const { error } = await auth.db
      .from("profiles")
      .update({ role_id: data.roleId })
      .eq("id", data.userId);

    if (error) {
      return { ok: false as const, error: error.message || "No se pudo cambiar el rol." };
    }
    return { ok: true as const };
  });

export const setUserActiveFn = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ userId: userIdField, active: z.boolean() }).parse(input),
  )
  .handler(async ({ data }) => {
    const auth = await requirePermission(PERMISSIONS.usersWrite);
    if (!auth.ok) return { ok: false as const, error: auth.error };

    if (data.userId === auth.user.id) {
      return { ok: false as const, error: "No puedes desactivar tu propia cuenta." };
    }

    const { error } = await auth.db
      .from("profiles")
      .update({ is_active: data.active })
      .eq("id", data.userId);

    if (error) {
      return { ok: false as const, error: error.message || "No se pudo actualizar la cuenta." };
    }
    return { ok: true as const };
  });
