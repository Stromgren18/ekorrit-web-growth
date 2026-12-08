import { it } from "node:test";
import { strict as assert } from "node:assert";
import { kanSortera, sorteraAdminRader, flyttaRad } from "./order.ts";

for (const nyckel of ["medarbetare", "dokument", "tjanster", "faq"]) {
  it(`${nyckel} kan sorteras manuellt`, () => {
    assert.equal(kanSortera(nyckel), true);
    assert.deepEqual(sorteraAdminRader(nyckel, [{ id: "a", sort_order: 2 }, { id: "b", sort_order: 1 }]).map((rad) => rad.id), ["b", "a"]);
  });
}

it("Aktuellt behåller senaste publiceringsdatum först och kan inte dras", () => {
  assert.equal(kanSortera("aktuellt"), false);
  assert.deepEqual(sorteraAdminRader("aktuellt", [{ id: "maj", published_at: "2026-05-01" }, { id: "nov", published_at: "2026-11-01" }]).map((rad) => rad.id), ["nov", "maj"]);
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