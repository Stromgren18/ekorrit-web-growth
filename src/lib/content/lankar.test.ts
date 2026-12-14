import assert from "node:assert/strict";
import { test } from "node:test";

import { delaTextMedLankar, utanLankar } from "./lankar.ts";

test("en webbadress som skrivs direkt i texten blir klickbar och öppnas i ny flik", () => {
  assert.deepEqual(delaTextMedLankar("Läs mer på https://skatteverket.se."), [
    { typ: "text", text: "Läs mer på " },
    { typ: "lank", text: "https://skatteverket.se", href: "https://skatteverket.se", extern: true, nyFlik: true },
    { typ: "text", text: "." },
  ]);
});

test("[Länktext](adress) visar länktexten i stället för adressen", () => {
  assert.deepEqual(delaTextMedLankar("[Läs mer hos Skatteverket](https://skatteverket.se)"), [
    { typ: "lank", text: "Läs mer hos Skatteverket", href: "https://skatteverket.se", extern: true, nyFlik: true },
  ]);
});

test("interna länkar stannar på sajten och öppnas inte i ny flik", () => {
  assert.deepEqual(delaTextMedLankar("[Kontakta oss](/kontakt) idag"), [
    { typ: "lank", text: "Kontakta oss", href: "/kontakt", extern: false, nyFlik: false },
    { typ: "text", text: " idag" },
  ]);
});

test("www-adresser och e-postadresser i en länk får rätt adress", () => {
  const www = delaTextMedLankar("www.ekorrit.se")[0];
  assert.deepEqual(www, { typ: "lank", text: "www.ekorrit.se", href: "https://www.ekorrit.se", extern: true, nyFlik: true });
  const epost = delaTextMedLankar("[Mejla oss](info@ekorrit.se)")[0];
  assert.deepEqual(epost, { typ: "lank", text: "Mejla oss", href: "mailto:info@ekorrit.se", extern: true, nyFlik: false });
});

test("otillåtna adresser blir aldrig länkar", () => {
  for (const text of ["[Klicka](javascript:alert(1))", "[Klicka](//ond.example)", "[Klicka](data:text/html,x)"]) {
    assert.ok(delaTextMedLankar(text).every((del) => del.typ === "text"), text);
  }
});

test("text utan länkar lämnas orörd", () => {
  assert.deepEqual(delaTextMedLankar("Vi kan ekonomi."), [{ typ: "text", text: "Vi kan ekonomi." }]);
  assert.deepEqual(delaTextMedLankar(null), []);
});

test("kort och sökbeskrivningar visar länktexten utan formatering", () => {
  assert.equal(utanLankar("Se [nya regler](https://skatteverket.se) nu"), "Se nya regler nu");
});
