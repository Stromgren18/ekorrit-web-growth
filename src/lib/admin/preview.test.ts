import { beforeEach, it as test } from "node:test";
import { strict as assert } from "node:assert";
import {
  appliceraUtkast,
  arForhandsvisningAktiv,
  lasUtkast,
  sparaUtkast,
  tabortUtkast,
  utkastNyckel,
} from "./preview.ts";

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
  clear() {
    this.data.clear();
  }
}

const localStorage = new MinnesLagring();
const sessionStorage = new MinnesLagring();
(globalThis as unknown as { window: unknown }).window = {
  localStorage,
  sessionStorage,
  location: { search: "?forhandsvisning=1" },
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

test("ett osparat nytt inlägg (tomt id) syns i förhandsgranskningen", () => {
  sparaUtkast("aktuellt", "ny", { id: "", slug: "nytt-inlagg", title: "Nytt inlägg" });
  const lista = appliceraUtkast("aktuellt", [{ id: "a1", slug: "gammalt", title: "Gammalt" }]);
  assert.equal(lista.length, 2);
  assert.equal(lista[1]?.slug, "nytt-inlagg");
});

test("utkast delas via localStorage medan förhandsgranskningsläget stannar i fliken", () => {
  sparaUtkast("aktuellt", "ny", { id: "", slug: "delat-utkast", title: "Delat utkast" });
  assert.equal(localStorage.getItem(utkastNyckel("aktuellt", "ny")) !== null, true);
  assert.equal(sessionStorage.getItem(utkastNyckel("aktuellt", "ny")), null);

  assert.equal(arForhandsvisningAktiv(), true);
  assert.equal(sessionStorage.getItem("ekorrit-forhandsvisning"), "1");
  assert.equal(localStorage.getItem("ekorrit-forhandsvisning"), null);
});

test("sparat eller avbrutet arbete städar bort utkastet från delad lagring", () => {
  sparaUtkast("aktuellt", "ny", { id: "", slug: "tas-bort", title: "Tas bort" });
  tabortUtkast("aktuellt", "ny");
  assert.equal(lasUtkast("aktuellt", "ny"), null);
  assert.equal(localStorage.getItem(utkastNyckel("aktuellt", "ny")), null);
});
