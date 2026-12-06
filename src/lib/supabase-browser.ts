import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseConfig } from "./supabase-config";

let client: SupabaseClient | undefined;

/** Cliente de Supabase para el navegador (comparte la sesión por cookies). */
export function getSupabaseBrowser(): SupabaseClient {
  if (!client) {
    const { url, key } = requireSupabaseConfig();
    client = createBrowserClient(url, key);
  }
  return client;
}
