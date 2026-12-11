/**
 * Admin-åtkomst kräver alltid en verifierad Supabase-session och rollen
 * `admin` i tabellen `user_roles`. Publik demoåtkomst ger ingen adminåtkomst.
 */
import { supabase } from "@/integrations/supabase/client";

export function harAdminAtkomst(
  userId: string | null | undefined,
  role: string | null | undefined,
): boolean {
  return Boolean(userId) && role === "admin";
}

export async function loggaIn(epost: string, losenord: string): Promise<{ ok: boolean; fel?: string }> {
  if (!supabase) return { ok: false, fel: "Databasen är inte kopplad, så inloggning kan inte användas." };

  const { error } = await supabase.auth.signInWithPassword({ email: epost, password: losenord });
  if (error) {
    if (error.message === "Invalid login credentials") {
      return { ok: false, fel: "Fel e-postadress eller lösenord." };
    }
    if (error.message === "Email not confirmed") {
      return { ok: false, fel: "E-postadressen måste bekräftas i Supabase innan du kan logga in." };
    }
    return { ok: false, fel: error.message };
  }

  if (await arAdmin()) return { ok: true };

  // Ett konto utan adminroll ska inte lämna kvar någon session i adminflödet.
  await supabase.auth.signOut();
  return { ok: false, fel: "Kontot saknar adminbehörighet." };
}

export async function arAdmin(): Promise<boolean> {
  if (!supabase) return false;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();

  return harAdminAtkomst(user.id, error ? null : data?.role);
}

export async function loggaUt(): Promise<void> {
  if (supabase) await supabase.auth.signOut();
}
