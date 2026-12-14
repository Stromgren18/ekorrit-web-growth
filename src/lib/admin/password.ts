type AuthError = { message: string; code?: string | undefined };
type PasswordAuth = {
  getUser: () => Promise<{ data: { user: { id: string } | null }; error: AuthError | null }>;
  updateUser: (attributes: { password: string; current_password: string }) => Promise<{
    data: { user: { id: string } | null }; error: AuthError | null;
  }>;
};

export function valideraLosenord(nuvarande: string, nytt: string, upprepat: string): string | null {
  if (!nuvarande) return "Ange ditt nuvarande lösenord.";
  if (nytt.length < 8) return "Det nya lösenordet måste innehålla minst 8 tecken.";
  if (nytt !== upprepat) return "De nya lösenorden stämmer inte överens.";
  if (nytt === nuvarande) return "Välj ett annat lösenord än ditt nuvarande.";
  return null;
}

export async function bytLosenord(
  auth: PasswordAuth | null,
  nuvarande: string,
  nytt: string,
  upprepat: string,
): Promise<{ ok: boolean; fel?: string }> {
  const fel = valideraLosenord(nuvarande, nytt, upprepat);
  if (fel) return { ok: false, fel };
  if (!auth) return { ok: false, fel: "Lösenordet kan inte ändras eftersom anslutningen saknas." };
  try {
    const { data, error } = await auth.getUser();
    if (error || !data.user) return { ok: false, fel: "Du behöver logga in igen innan du kan byta lösenord." };
    const resultat = await auth.updateUser({ password: nytt, current_password: nuvarande });
    if (resultat.error) {
      const code = resultat.error.code;
      if (code === "reauthentication_needed" || code === "reauthentication_not_valid") {
        return { ok: false, fel: "Logga ut och logga in igen, och försök sedan byta lösenord." };
      }
      if (code === "invalid_credentials" || code === "invalid_current_password") {
        return { ok: false, fel: "Det nuvarande lösenordet är fel." };
      }
      if (code === "weak_password") return { ok: false, fel: "Lösenordet uppfyller inte säkerhetskraven. Välj ett längre lösenord med både bokstäver, siffror och symboler." };
      if (code === "same_password") return { ok: false, fel: "Välj ett annat lösenord än ditt nuvarande." };
      return { ok: false, fel: "Lösenordet kunde inte ändras. Kontrollera ditt nuvarande lösenord och försök igen." };
    }
    if (resultat.data.user?.id !== data.user.id) return { ok: false, fel: "Lösenordsbytet kunde inte bekräftas. Försök igen." };
    return { ok: true };
  } catch {
    return { ok: false, fel: "Det gick inte att ansluta. Kontrollera din internetanslutning och försök igen." };
  }
}