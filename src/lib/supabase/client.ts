import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

// Equivale a tu Supabase.swift: un solo cliente para toda la app (en el navegador).
// La sesión se guarda en cookies para que el proxy (src/proxy.ts) también la vea.
let client: SupabaseClient | undefined;

export function supabase(): SupabaseClient {
  if (!client) {
    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
  }
  return client;
}

/** id del usuario con sesión (o null). Lee la sesión local, no hace petición. */
export async function currentUserId(): Promise<string | null> {
  const { data } = await supabase().auth.getSession();
  return data.session?.user.id ?? null;
}
