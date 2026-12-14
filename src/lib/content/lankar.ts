/**
 * Gör om redaktionell text till delar av vanlig text och klickbara länkar.
 * Stöder [Länktext](adress) samt rena webbadresser som skrivs direkt i texten.
 */
export type TextDel =
  | { typ: "text"; text: string }
  | { typ: "lank"; text: string; href: string; extern: boolean; nyFlik: boolean };

const MONSTER = /\[([^\]\n]+)\]\(([^)\s]+)\)|((?:https?:\/\/|www\.)[^\s<>()[\]]+)/gi;
const AVSLUTANDE_TECKEN = /[.,;:!?"”'’]+$/;
const EPOST = /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/;

/** Bara vanliga webbadresser, interna sidor, e-post och telefon får bli länkar. */
export function sakerAdress(ra: string): { href: string; extern: boolean; nyFlik: boolean } | null {
  const adress = ra.trim();
  if (!adress) return null;
  if (adress.startsWith("/") && !adress.startsWith("//")) return { href: adress, extern: false, nyFlik: false };
  if (/^https?:\/\/\S+$/i.test(adress)) return { href: adress, extern: true, nyFlik: true };
  if (/^www\.\S+$/i.test(adress)) return { href: `https://${adress}`, extern: true, nyFlik: true };
  if (/^(mailto|tel):\S+$/i.test(adress)) return { href: adress, extern: true, nyFlik: false };
  if (EPOST.test(adress)) return { href: `mailto:${adress}`, extern: true, nyFlik: false };
  return null;
}

export function delaTextMedLankar(varde: unknown): TextDel[] {
  const text = typeof varde === "string" ? varde : "";
  const delar: TextDel[] = [];
  const laggText = (t: string) => {
    if (!t) return;
    const sista = delar[delar.length - 1];
    if (sista && sista.typ === "text") sista.text += t;
    else delar.push({ typ: "text", text: t });
  };

  let plats = 0;
  for (const traff of text.matchAll(MONSTER)) {
    const start = traff.index ?? 0;
    laggText(text.slice(plats, start));
    plats = start + traff[0].length;

    const lanktext = traff[1];
    const lankadress = traff[2];
    if (lanktext !== undefined && lankadress !== undefined) {
      const adress = sakerAdress(lankadress);
      // En otillåten adress visas som den skrevs, så att ingenting försvinner ur texten.
      if (adress) delar.push({ typ: "lank", text: lanktext.trim(), ...adress });
      else laggText(traff[0]);
      continue;
    }

    const hel = traff[3] ?? "";
    const svans = AVSLUTANDE_TECKEN.exec(hel)?.[0] ?? "";
    const ren = svans ? hel.slice(0, -svans.length) : hel;
    const adress = sakerAdress(ren);
    if (adress) {
      delar.push({ typ: "lank", text: ren, ...adress });
      laggText(svans);
    } else laggText(hel);
  }
  laggText(text.slice(plats));
  return delar;
}

/** Texten utan länkformatering – för kort, sökbeskrivningar och ytor som redan är en länk. */
export function utanLankar(varde: unknown): string {
  return delaTextMedLankar(varde)
    .map((del) => del.text)
    .join("");
}
