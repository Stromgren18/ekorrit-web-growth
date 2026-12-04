/**
 * Förhandsgranskning: osparade utkast lagras tillfälligt i localStorage så
 * att även en ny flik kan läsa dem. Själv läget aktiveras per flik via
 * sessionStorage och ?forhandsvisning=1, så vanliga sidbesök påverkas inte.
 * Inget skrivs till databasen eller demoläget förrän "Spara" trycks.
 */

const FLAGGA = "ekorrit-forhandsvisning";
const PREFIX = "forhandsvisning:";

const fliklagring = () => (typeof window === "undefined" ? null : window.sessionStorage);
const utkastlagring = () => (typeof window === "undefined" ? null : window.localStorage);

/** Nyckel för ett utkast: tabellsektion per rad, eller JSON-sektion per sida. */
export function utkastNyckel(tabell: string, id: string): string {
  return `${PREFIX}${tabell}:${id}`;
}

/** Stabil identitet för en rad – demodata saknar ibland id. */
export function radIdentitet(rad: Record<string, unknown>): string {
  return String(
    rad["id"] || rad["slug"] || rad["company_name"] || rad["question"] || rad["title"] || rad["name"] || "ny",
  );
}

/** Aktiveras när en sida öppnas med ?forhandsvisning=1. Returnerar true om läget är på. */
export function arForhandsvisningAktiv(): boolean {
  const l = fliklagring();
  if (!l) return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("forhandsvisning") === "1") {
      l.setItem(FLAGGA, "1");
      return true;
    }
    return l.getItem(FLAGGA) === "1";
  } catch {
    return false;
  }
}

export function stangForhandsvisning(): void {
  fliklagring()?.removeItem(FLAGGA);
}

/** Sparar/ersätter ett utkast för en tabellrad. */
export function sparaUtkast(tabell: string, id: string, rad: Record<string, unknown>): void {
  try {
    utkastlagring()?.setItem(utkastNyckel(tabell, id), JSON.stringify(rad));
  } catch {
    /* lagring full – ignoreras */
  }
}

export function lasUtkast<T>(tabell: string, id: string): T | null {
  try {
    const rått = utkastlagring()?.getItem(utkastNyckel(tabell, id));
    return rått ? (JSON.parse(rått) as T) : null;
  } catch {
    return null;
  }
}

export function tabortUtkast(tabell: string, id: string): void {
  utkastlagring()?.removeItem(utkastNyckel(tabell, id));
}

/** Meddelar andra flikar när ett utkast ändras eller tas bort. */
export function prenumereraPaUtkast(callback: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const lyssnare = (event: StorageEvent) => {
    if (event.storageArea === window.localStorage && event.key?.startsWith(PREFIX)) callback();
  };
  window.addEventListener("storage", lyssnare);
  return () => window.removeEventListener("storage", lyssnare);
}

/** Alla utkast för en tabell (för att kunna lägga till helt nya poster i listor). */
export function allaUtkast<T>(tabell: string): T[] {
  const l = utkastlagring();
  if (!l) return [];
  const ut: T[] = [];
  try {
    for (let i = 0; i < l.length; i++) {
      const nyckel = l.key(i);
      if (nyckel?.startsWith(`${PREFIX}${tabell}:`)) {
        const rått = l.getItem(nyckel);
        if (rått) ut.push(JSON.parse(rått) as T);
      }
    }
  } catch {
    /* ignoreras */
  }
  return ut;
}

/**
 * Slår ihop en hämtad lista med utkasten: befintliga rader ersätts,
 * helt nya utkast läggs till sist. Körs bara i förhandsgranskningsläge.
 */
export function appliceraUtkast<T>(tabell: string, lista: T[]): T[] {
  if (!arForhandsvisningAktiv()) return lista;
  const utkast = allaUtkast<T>(tabell);
  if (utkast.length === 0) return lista;
  // Demodata saknar ibland id – fall tillbaka på slug eller rubrikliknande fält.
  const idAv = (rad: T) => {
    const r = rad as Record<string, unknown>;
    // `||` så att nya utkast med tomt id ("") faller vidare till slug/rubrik.
    return String(r["id"] || r["slug"] || r["company_name"] || r["question"] || r["title"] || r["name"] || "");
  };
  const perId = new Map(utkast.map((u) => [idAv(u), u]));
  const sammanslagen = lista.map((rad) => perId.get(idAv(rad)) ?? rad);
  const kanda = new Set(lista.map(idAv));
  for (const u of utkast) {
    const id = idAv(u);
    if (id && !kanda.has(id)) sammanslagen.push(u);
  }
  return sammanslagen;
}

/** JSON-sektioner (sidor/site): utkastet skriver över det sparade objektet. */
export function appliceraJsonUtkast<T extends object>(
  tabell: string,
  nyckel: string,
  data: T,
): T {
  if (!arForhandsvisningAktiv()) return data;
  const utkast = lasUtkast<Record<string, unknown>>(tabell, nyckel);
  return utkast ? ({ ...data, ...utkast } as T) : data;
}

/** Bygger den publika adressen som visar utkastet. */
export function byggForhandsvisningsUrl(sokvag: string): string {
  const skiljetecken = sokvag.includes("?") ? "&" : "?";
  return `${sokvag}${skiljetecken}forhandsvisning=1`;
}
