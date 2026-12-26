/**
 * Capa de abstracción preparada para integrar Supabase posteriormente.
 *
 * IMPORTANTE:
 * - No contiene claves secretas ni conexiones activas todavía.
 * - Cuando se integre @supabase/ssr o @supabase/supabase-js, este módulo
 *   expondrá el cliente tipado y las utilidades de sesión por agente.
 */

export interface SupabaseIntegrationStatus {
  configured: boolean;
  mode: "demo_local" | "supabase_connected";
  rlsIsolationReady: boolean;
  notes: string;
}

export function getSupabaseStatus(): SupabaseIntegrationStatus {
  return {
    configured: false,
    mode: "demo_local",
    rlsIsolationReady: true,
    notes:
      "Operando con datos ficticios de demostración aislados por agentId. Listo para conectar NEXT_PUBLIC_SUPABASE_URL y la clave pública anon en fases posteriores.",
  };
}
