/**
 * Configuración pública de Supabase.
 *
 * La publishable key está diseñada para vivir en el navegador: no da acceso a
 * nada que las políticas RLS no permitan. Dejamos los valores del proyecto como
 * respaldo para que el sitio publicado funcione aunque el hosting no tenga
 * configuradas las variables de build. Las variables `VITE_*` tienen prioridad.
 */
const FALLBACK_SUPABASE_URL = "https://oaejoelfcuzagahcojtw.supabase.co";
const FALLBACK_SUPABASE_ANON_KEY = "sb_publishable_mByTBtUi9VMHCXX0dhIotQ_zObJjx63";

const envUrl = (import.meta.env["VITE_SUPABASE_URL"] as string | undefined)?.trim();
const envKey = (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined)?.trim();

export const SUPABASE_URL = envUrl || FALLBACK_SUPABASE_URL;
export const SUPABASE_ANON_KEY = envKey || FALLBACK_SUPABASE_ANON_KEY;

export function requireSupabaseConfig(): { url: string; key: string } {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      "Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY. Revisa .env.local (dev) o las variables del hosting.",
    );
  }
  return { url: SUPABASE_URL, key: SUPABASE_ANON_KEY };
}
