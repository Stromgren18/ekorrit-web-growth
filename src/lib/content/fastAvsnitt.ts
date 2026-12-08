/** Platsen för ett fast avsnitt bland de valfria: 0 = först, antal = sist. Okända värden ger först. */
export function fastPlats(varde: unknown, antal: number): number {
  const n = typeof varde === "number" && Number.isFinite(varde) ? Math.trunc(varde) : 0;
  return Math.min(Math.max(n, 0), Math.max(antal, 0));
}

/** Lägger in det fasta avsnittet på sin plats utan att ändra originallistan. */
export function medFast<T>(lista: readonly T[], fast: T, plats: unknown): T[] {
  const kopia = [...lista];
  kopia.splice(fastPlats(plats, lista.length), 0, fast);
  return kopia;
}
