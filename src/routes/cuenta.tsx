import { useState } from "react";
import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import {
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { Logo } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  changePasswordFn,
  getAuthContextFn,
  signOutFn,
  updateProfileFn,
  type AuthUser,
} from "@/lib/auth";
import { isStaff } from "@/lib/permissions";

export const Route = createFileRoute("/cuenta")({
  validateSearch: (search: Record<string, unknown>): { error?: string } => ({
    ...(typeof search["error"] === "string" ? { error: search["error"] } : {}),
  }),
  beforeLoad: async (): Promise<{ user: AuthUser }> => {
    const user = await getAuthContextFn();
    if (!user) throw redirect({ href: "/entrar?redirect=/cuenta" });
    return { user };
  },
  component: AccountPage,
});

function AccountPage() {
  const { user } = Route.useRouteContext();
  const search = Route.useSearch();
  const router = useRouter();

  const [fullName, setFullName] = useState(user.fullName ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const staff = isStaff(user.role.permissions);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingProfile(true);
    try {
      const result = await updateProfileFn({ data: { fullName, phone } });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Datos actualizados");
      await router.invalidate();
    } finally {
      setSavingProfile(false);
    }
  }

  async function savePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newPassword.length < 8) {
      toast.error("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Las contraseñas no coinciden.");
      return;
    }
    setSavingPassword(true);
    try {
      const result = await changePasswordFn({ data: { currentPassword, newPassword } });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Contraseña actualizada");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } finally {
      setSavingPassword(false);
    }
  }

  async function signOut() {
    await signOutFn();
    await router.invalidate();
    window.location.assign("/");
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4">
          <Link to="/" aria-label="Enigma Shop inicio">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle size="md" />
            <Button variant="ghost" size="sm" onClick={signOut} className="gap-2">
              <LogOut /> Salir
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label-tech text-glow">MI CUENTA</p>
            <h1 className="mt-2 font-display text-3xl font-semibold">
              {user.fullName || "Tu cuenta"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
          </div>
          {staff ? (
            <Button asChild>
              <Link to="/admin">
                <LayoutDashboard /> Ir al panel
              </Link>
            </Button>
          ) : null}
        </div>

        {search.error === "sin-permiso" ? (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
            Tu cuenta no tiene acceso al panel de administración.
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="rounded-2xl border border-border bg-card/60 p-6">
            <div className="flex items-center gap-2">
              <User className="size-4 text-primary" />
              <h2 className="font-display text-lg font-semibold">Datos personales</h2>
            </div>

            <form onSubmit={saveProfile} className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Nombre completo</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Tu nombre"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="477 123 4567"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Correo</Label>
                  <Input id="email" value={user.email} disabled readOnly />
                </div>
              </div>

              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? <Loader2 className="animate-spin" /> : null}
                Guardar cambios
              </Button>
            </form>
          </section>

          <section className="space-y-6">
            <div className="rounded-2xl border border-border bg-card/60 p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" />
                <h2 className="font-display text-lg font-semibold">Rol y acceso</h2>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Rol</dt>
                  <dd className="font-medium">{user.role.label}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Correo</dt>
                  <dd className="flex min-w-0 items-center gap-1.5 font-medium">
                    <Mail className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">{user.email}</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Teléfono</dt>
                  <dd className="flex items-center gap-1.5 font-medium">
                    <Phone className="size-3.5 text-muted-foreground" />
                    {user.phone || "Sin registrar"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-border bg-card/60 p-6">
              <div className="flex items-center gap-2">
                <KeyRound className="size-4 text-primary" />
                <h2 className="font-display text-lg font-semibold">Contraseña</h2>
              </div>

              <form onSubmit={savePassword} className="mt-4 space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Contraseña actual</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">Nueva contraseña</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar nueva contraseña</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                  />
                </div>
                <Button type="submit" variant="outline" disabled={savingPassword}>
                  {savingPassword ? <Loader2 className="animate-spin" /> : null}
                  Cambiar contraseña
                </Button>
              </form>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
