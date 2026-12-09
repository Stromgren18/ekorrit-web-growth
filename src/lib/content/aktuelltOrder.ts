type ArtikelOrdning = { id: string; sort_order?: unknown; published_at?: unknown };

/** Manuella positioner först; äldre rader utan position behåller datumordning. */
export function sorteraArtikelRader<T extends ArtikelOrdning>(lista: T[]): T[] {
  const position = (rad: T) => typeof rad.sort_order === "number" && Number.isFinite(rad.sort_order)
    ? rad.sort_order : Number.POSITIVE_INFINITY;
  return [...lista].sort((a, b) => {
    const aPosition = position(a);
    const bPosition = position(b);
    if (aPosition !== bPosition) return aPosition < bPosition ? -1 : 1;
    return String(b.published_at ?? "").localeCompare(String(a.published_at ?? "")) || a.id.localeCompare(b.id);
  });
}