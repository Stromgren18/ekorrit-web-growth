import { describe, it as test } from "node:test";
import { strict as assert } from "node:assert";
import { harAdminAtkomst } from "./auth.ts";

describe("obligatorisk admininloggning", () => {
  test("adminroll utan verifierad inloggning ger ingen åtkomst", () => {
    assert.equal(harAdminAtkomst(null, "admin"), false);
    assert.equal(harAdminAtkomst(undefined, "admin"), false);
  });

  test("inloggning utan adminroll ger ingen åtkomst", () => {
    assert.equal(harAdminAtkomst("anvandar-id", null), false);
    assert.equal(harAdminAtkomst("anvandar-id", "user"), false);
  });

  test("verifierad inloggning med adminroll ger åtkomst", () => {
    assert.equal(harAdminAtkomst("anvandar-id", "admin"), true);
  });
});
