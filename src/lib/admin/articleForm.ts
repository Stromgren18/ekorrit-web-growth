import type { Falt } from "./sections";

export const AKTUELLT_STANDARDBILD = "/images/aktuellt-dokument.jpg";

export type FormRad = Record<string, unknown>;

/** Gör en rubrik till ett säkert, läsbart länknamn. */
export function skapaSlug(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
}

/** Väljer ett ledigt länknamn och lägger till -2, -3 … vid kollision. */
export function uniktSlug(text: string, rader: FormRad[], ignoreraId = ""): string {
  const bas = skapaSlug(text);
  if (!bas) return "";

  const upptagna = new Set(
    rader
      .filter((rad) => String(rad["id"] ?? "") !== ignoreraId)
      .map((rad) => String(rad["slug"] ?? "").trim().toLowerCase()),
  );
  if (!upptagna.has(bas)) return bas;

  let nummer = 2;
  while (upptagna.has(`${bas}-${nummer}`)) nummer += 1;
  return `${bas}-${nummer}`;
}

/** Lokalt civil datum i Sverige, oavsett var webbplatsen körs. */
export function dagensDatum(now = new Date()): string {
  const delar = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Stockholm",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const hamta = (typ: Intl.DateTimeFormatPartTypes) =>
    delar.find((del) => del.type === typ)?.value ?? "";
  return `${hamta("year")}-${hamta("month")}-${hamta("day")}`;
}

export function nyArtikelVarden(now = new Date()): FormRad {
  return {
    published_at: dagensDatum(now),
    image_url: AKTUELLT_STANDARDBILD,
  };
}

/** Trimmar text och kompletterar de värden som databasen kräver. */
export function forberedArtikel(rad: FormRad, now = new Date()): FormRad {
  const title = String(rad["title"] ?? "").trim();
  const slug = String(rad["slug"] ?? "").trim();
  const publishedAt = String(rad["published_at"] ?? "").trim();
  const imageUrl = String(rad["image_url"] ?? "").trim();

  return {
    ...rad,
    title,
    slug: skapaSlug(slug || title),
    excerpt: String(rad["excerpt"] ?? "").trim(),
    content: String(rad["content"] ?? "").trim(),
    published_at: publishedAt || dagensDatum(now),
    image_url: imageUrl || AKTUELLT_STANDARDBILD,
  };
}

function arGiltigtDatum(varde: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(varde);
  if (!match) return false;
  const ar = Number(match[1]);
  const manad = Number(match[2]);
  const dag = Number(match[3]);
  const datum = new Date(Date.UTC(ar, manad - 1, dag));
  return (
    datum.getUTCFullYear() === ar &&
    datum.getUTCMonth() === manad - 1 &&
    datum.getUTCDate() === dag
  );
}

/** Gemensam kontroll av obligatoriska fält, datum och länknamn. */
export function valideraFalt(falt: Falt[], rad: FormRad): Record<string, string> {
  const fel: Record<string, string> = {};

  for (const f of falt) {
    const varde = rad[f.nyckel];
    if (f.krav && (varde === null || varde === undefined || String(varde).trim() === "")) {
      fel[f.nyckel] = `Fyll i ${f.label.toLowerCase()}.`;
      continue;
    }
    if (f.typ === "date" && varde && !arGiltigtDatum(String(varde))) {
      fel[f.nyckel] = "Ange ett giltigt datum.";
    }
    if (f.nyckel === "slug" && varde && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(varde))) {
      fel[f.nyckel] = "Använd små bokstäver, siffror och bindestreck utan mellanslag.";
    }
  }

  return fel;
}
