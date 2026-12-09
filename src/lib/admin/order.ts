import { sorteraArtikelRader } from "../content/aktuelltOrder.ts";

type SorteringsRad = Record<string, unknown> & { id: string };

export function kanSortera(nyckel: string): boolean {
  return ["medarbetare", "dokument", "tjanster", "faq", "aktuellt"].includes(nyckel);
}

export function sorteraAdminRader<T extends SorteringsRad>(nyckel: string, rader: T[]): T[] {
  if (nyckel === "aktuellt") return sorteraArtikelRader(rader);
  if (kanSortera(nyckel)) {
    return [...rader].sort((a, b) => Number(a["sort_order"] ?? 0) - Number(b["sort_order"] ?? 0));
  }
  const datum = nyckel === "inkorg" ? "created_at" : null;
  return datum
    ? [...rader].sort((a, b) => String(b[datum] ?? "").localeCompare(String(a[datum] ?? "")))
    : [...rader];
}

export function flyttaRad<T extends SorteringsRad>(rader: T[], aktivId: string, malId: string): T[] {
  const fran = rader.findIndex((rad) => rad.id === aktivId);
  const till = rader.findIndex((rad) => rad.id === malId);
  if (fran < 0 || till < 0 || fran === till) return rader;
  const nya = [...rader];
  const [rad] = nya.splice(fran, 1);
  if (!rad) return rader;
  nya.splice(till, 0, rad);
  return nya.map((post, index) => ({ ...post, sort_order: index + 1 }));
}