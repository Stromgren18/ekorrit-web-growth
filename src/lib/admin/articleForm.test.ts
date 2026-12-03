import { describe, it as test } from "node:test";
import { strict as assert } from "node:assert";
import {
  AKTUELLT_STANDARDBILD,
  dagensDatum,
  forberedArtikel,
  nyArtikelVarden,
  skapaSlug,
  uniktSlug,
  valideraFalt,
} from "./articleForm.ts";

describe("nya Aktuellt-artiklar", () => {
  test("svenska tecken och mellanslag blir ett giltigt länknamn", () => {
    assert.equal(skapaSlug("Nya regler för moms – årsöversikt"), "nya-regler-for-moms-arsoversikt");
  });

  test("ett upptaget länknamn får en unik ändelse", () => {
    const rader = [{ id: "1", slug: "nya-regler" }, { id: "2", slug: "nya-regler-2" }];
    assert.equal(uniktSlug("Nya regler", rader), "nya-regler-3");
  });

  test("redigering av en befintlig artikel räknar inte dess eget länknamn som upptaget", () => {
    assert.equal(uniktSlug("Nya regler", [{ id: "1", slug: "nya-regler" }], "1"), "nya-regler");
  });

  test("dagens datum använder svensk kalenderdag", () => {
    assert.equal(dagensDatum(new Date("2026-12-03T23:30:00Z")), "2026-12-04");
  });

  test("nya artiklar får datum och standardbild direkt", () => {
    assert.deepEqual(nyArtikelVarden(new Date("2026-12-03T12:00:00Z")), {
      published_at: "2026-12-03",
      image_url: AKTUELLT_STANDARDBILD,
    });
  });

  test("tomt datum och tom bild kompletteras före sparning", () => {
    const rad = forberedArtikel(
      { title: "  Ny artikel  ", slug: "", published_at: "", image_url: "" },
      new Date("2026-12-03T12:00:00Z"),
    );
    assert.equal(rad["title"], "Ny artikel");
    assert.equal(rad["slug"], "ny-artikel");
    assert.equal(rad["published_at"], "2026-12-03");
    assert.equal(rad["image_url"], AKTUELLT_STANDARDBILD);
  });

  test("obligatoriska artikelfält stoppas med ett tydligt fel", () => {
    const fel = valideraFalt(
      [{ nyckel: "title", label: "Rubrik", typ: "text", krav: true }],
      { title: "   " },
    );
    assert.equal(fel["title"], "Fyll i rubrik.");
  });

  test("ett ogiltigt kalenderdatum stoppas", () => {
    const fel = valideraFalt(
      [{ nyckel: "published_at", label: "Publiceringsdatum", typ: "date", krav: true }],
      { published_at: "2026-02-30" },
    );
    assert.equal(fel["published_at"], "Ange ett giltigt datum.");
  });
});
