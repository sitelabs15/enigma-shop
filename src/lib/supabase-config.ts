export const SUPABASE_URL = (import.meta.env["VITE_SUPABASE_URL"] as string | undefined)?.trim();
export const SUPABASE_ANON_KEY = (
  import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined
)?.trim();

export function requireSupabaseConfig(): { url: string; key: string } {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      "Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY. Revisa .env.local (dev) o las variables del hosting.",
    );
  }
  return { url: SUPABASE_URL, key: SUPABASE_ANON_KEY };
}
