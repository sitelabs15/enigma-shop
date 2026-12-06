import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { getCookies, setCookie } from "@tanstack/react-start/server";
import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseConfig } from "./supabase-config";

/**
 * Cliente de Supabase para el servidor. Lee y escribe la sesión en cookies
 * para que funcione tanto en SSR como en las server functions.
 *
 * No se debe reutilizar entre peticiones: crear uno por petición.
 */
export function createSupabaseServerClient(): SupabaseClient {
  const { url, key } = requireSupabaseConfig();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        const cookies = getCookies();
        return Object.entries(cookies).map(([name, value]) => ({ name, value }));
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          setCookie(name, value, options as CookieOptions);
        }
      },
    },
  });
}
