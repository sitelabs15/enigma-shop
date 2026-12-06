import { useState } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";

import { AuthShell, FormError, FormNotice } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAuthContextFn, signInFn } from "@/lib/auth";
import { PERMISSIONS, can } from "@/lib/permissions";

function safeRedirect(value: string | undefined): string | undefined {
  if (!value) return undefined;
  if (!value.startsWith("/") || value.startsWith("//")) return undefined;
  return value;
}

export const Route = createFileRoute("/entrar")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { redirect?: string; confirmado?: string } => ({
    ...(typeof search["redirect"] === "string" && search["redirect"]
      ? { redirect: search["redirect"] }
      : {}),
    ...(search["confirmado"] ? { confirmado: "1" } : {}),
  }),
  beforeLoad: async ({ search }) => {
    const user = await getAuthContextFn();
    if (user) {
      const target =
        safeRedirect(search.redirect) ??
        (can(user.role.permissions, PERMISSIONS.adminAccess) ? "/admin" : "/cuenta");
      throw redirect({ href: target });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const search = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await signInFn({ data: { email, password } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const target =
        safeRedirect(search.redirect) ??
        (can(result.user.role.permissions, PERMISSIONS.adminAccess) ? "/admin" : "/cuenta");
      // Recarga completa: garantiza que las cookies de sesión ya viajen en la petición.
      window.location.assign(target);
    } catch {
      setError("No se pudo iniciar sesión. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Inicia sesión"
      subtitle="Accede a tu cuenta para dar seguimiento a pedidos y direcciones."
      footer={
        <p className="mt-5 text-center text-sm text-muted-foreground">
          ¿Todavía no tienes cuenta?{" "}
          <Link to="/registro" className="font-medium text-primary hover:underline">
            Crear cuenta
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {search.confirmado ? (
          <FormNotice>Correo confirmado. Ya puedes iniciar sesión.</FormNotice>
        ) : null}
        {error ? <FormError>{error}</FormError> : null}

        <div className="space-y-2">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="tu@correo.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Contraseña</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <LogIn />}
          {loading ? "Entrando…" : "Entrar"}
        </Button>
      </form>
    </AuthShell>
  );
}
