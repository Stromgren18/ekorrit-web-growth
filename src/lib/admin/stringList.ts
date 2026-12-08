/** Preserve blank lines while typing so Enter can start a new list item. */
export function listaFranText(text: string): string[] {
  return text.split("\n");
}