import { it } from "node:test";
import { strict as assert } from "node:assert";
import { kanSortera, sorteraAdminRader, flyttaRad } from "./order.ts";
import { sorteraArtikelRader } from "../content/aktuelltOrder.ts";

for (const nyckel of ["medarbetare", "dokument", "tjanster", "faq", "aktuellt"]) {
  it(`${nyckel} kan sorteras manuellt`, () => {
    assert.equal(kanSortera(nyckel), true);
    assert.deepEqual(sorteraAdminRader(nyckel, [{ id: "a", sort_order: 2 }, { id: "b", sort_order: 1 }]).map((rad) => rad.id), ["b", "a"]);
  });
}

it("Aktuellt utan manuell ordning behåller senaste publiceringsdatum först", () => {
  assert.deepEqual(sorteraAdminRader("aktuellt", [{ id: "maj", published_at: "2026-05-01" }, { id: "nov", published_at: "2026-11-01" }]).map((rad) => rad.id), ["nov", "maj"]);
});

it("Aktuellt har samma manuella ordning i admin och publikt oavsett publiceringsdatum", () => {
  const rader = [{ id: "ny", published_at: "2026-12-09", sort_order: 2 }, { id: "gammal", published_at: "2026-05-01", sort_order: 1 }];
  assert.deepEqual(sorteraAdminRader("aktuellt", rader).map((rad) => rad.id), ["gammal", "ny"]);
  assert.deepEqual(sorteraArtikelRader(rader).map((rad) => rad.id), ["gammal", "ny"]);
});

it("Aktuellt med saknade positioner sorteras efter manuella rader och sedan på datum", () => {
  const rader = [{ id: "maj", published_at: "2026-05-01" }, { id: "nov", published_at: "2026-11-01", sort_order: null }, { id: "vald", published_at: "2026-01-01", sort_order: 1 }];
  assert.deepEqual(sorteraAdminRader("aktuellt", rader).map((rad) => rad.id), ["vald", "nov", "maj"]);
  assert.deepEqual(sorteraArtikelRader(rader).map((rad) => rad.id), ["vald", "nov", "maj"]);
});

it("Aktuellt kan flyttas och behåller publiceringsdatumen", () => {
  const rader = [{ id: "ny", published_at: "2026-12-09" }, { id: "gammal", published_at: "2026-05-01" }];
  const flyttade = flyttaRad(rader, "gammal", "ny");
  assert.deepEqual(flyttade, [{ id: "gammal", published_at: "2026-05-01", sort_order: 1 }, { id: "ny", published_at: "2026-12-09", sort_order: 2 }]);
  assert.deepEqual(sorteraArtikelRader(flyttade).slice(0, 3).map((rad) => rad.id), ["gammal", "ny"]);
});

it("Inkorgen behåller senaste ankomsttid först och kan inte dras", () => {
  assert.equal(kanSortera("inkorg"), false);
  assert.deepEqual(sorteraAdminRader("inkorg", [{ id: "a", created_at: "2026-12-08T10:00:00Z" }, { id: "b", created_at: "2026-12-08T12:00:00Z" }]).map((rad) => rad.id), ["b", "a"]);
});

it("flytt av medarbetare ger sammanhängande ordning utan att ändra originalet", () => {
  const rader = [{ id: "a", sort_order: 1 }, { id: "b", sort_order: 2 }, { id: "c", sort_order: 3 }];
  assert.deepEqual(flyttaRad(rader, "c", "a"), [{ id: "c", sort_order: 1 }, { id: "a", sort_order: 2 }, { id: "b", sort_order: 3 }]);
  assert.equal(rader[0]?.id, "a");
  assert.equal(flyttaRad(rader, "saknas", "a"), rader);
});