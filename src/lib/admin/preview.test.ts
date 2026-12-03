import { it as test } from "node:test";
import { strict as assert } from "node:assert";
import { appliceraUtkast, sparaUtkast } from "./preview.ts";

class MinnesLagring {
  private data = new Map<string, string>();
  get length() {
    return this.data.size;
  }
  key(i: number) {
    return [...this.data.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

(globalThis as unknown as { window: unknown }).window = {
  sessionStorage: new MinnesLagring(),
  location: { search: "?forhandsvisning=1" },
};

test("ett osparat nytt inlägg (tomt id) syns i förhandsgranskningen", () => {
  sparaUtkast("aktuellt", "ny", { id: "", slug: "nytt-inlagg", title: "Nytt inlägg" });
  const lista = appliceraUtkast("aktuellt", [{ id: "a1", slug: "gammalt", title: "Gammalt" }]);
  assert.equal(lista.length, 2);
  assert.equal(lista[1]?.slug, "nytt-inlagg");
});
