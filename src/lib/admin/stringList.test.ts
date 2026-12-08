import { it } from "node:test";
import { strict as assert } from "node:assert";
import { listaFranText } from "./stringList.ts";

it("behåller nya rader så fler punkter kan skrivas", () => {
  assert.deepEqual(listaFranText("Bokföring\n\n"), ["Bokföring", "", ""]);
  assert.deepEqual(listaFranText("Bokföring\nLöner"), ["Bokföring", "Löner"]);
});