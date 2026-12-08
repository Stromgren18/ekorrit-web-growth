import { test } from "node:test";
import { strict as assert } from "node:assert";
import { hittaSektion } from "./sections.ts";
import { valideraFalt } from "./articleForm.ts";

test("medarbetare kan sparas utan kort presentation", () => {
  const sektion = hittaSektion("medarbetare");
  assert.ok(sektion?.falt);
  const presentation = sektion.falt.find((falt) => falt.nyckel === "bio");
  assert.ok(presentation);
  assert.notEqual(presentation.krav, true);
  for (const bio of ["", null, undefined]) {
    assert.deepEqual(valideraFalt(sektion.falt, { name: "Anna", role: "Redovisningskonsult", bio }), {});
  }
});