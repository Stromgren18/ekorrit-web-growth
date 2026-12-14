import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { bytLosenord, valideraLosenord } from "./password.ts";

describe("lösenordsbyte", () => {
  it("kräver nuvarande lösenord", () => {
    assert.equal(valideraLosenord("", "nytt-losenord", "nytt-losenord"), "Ange ditt nuvarande lösenord.");
  });
  it("kräver minst åtta tecken", () => {
    assert.equal(valideraLosenord("gammalt", "1234567", "1234567"), "Det nya lösenordet måste innehålla minst 8 tecken.");
    assert.equal(valideraLosenord("gammalt", "12345678", "12345678"), null);
  });
  it("kräver två likadana nya lösenord", () => {
    assert.equal(valideraLosenord("gammalt", "nytt-losenord", "annat-losenord"), "De nya lösenorden stämmer inte överens.");
  });
  it("avvisar oförändrat lösenord", () => {
    assert.equal(valideraLosenord("samma-losenord", "samma-losenord", "samma-losenord"), "Välj ett annat lösenord än ditt nuvarande.");
  });
  it("saknad anslutning ger inte framgång", async () => {
    assert.equal((await bytLosenord(null, "gammalt", "nytt-losenord", "nytt-losenord")).ok, false);
  });
  it("utloggad användare kan inte uppdatera lösenord", async () => {
    const result = await bytLosenord({
      getUser: async () => ({ data: { user: null }, error: null }),
      updateUser: async () => { throw new Error("Får inte anropas"); },
    }, "gammalt", "nytt-losenord", "nytt-losenord");
    assert.equal(result.fel, "Du behöver logga in igen innan du kan byta lösenord.");
  });
  it("skickar båda lösenorden och bekräftar rätt användare", async () => {
    const result = await bytLosenord({
      getUser: async () => ({ data: { user: { id: "konto" } }, error: null }),
      updateUser: async (attributes) => {
        assert.deepEqual(attributes, { password: "nytt-losenord", current_password: "gammalt" });
        return { data: { user: { id: "konto" } }, error: null };
      },
    }, "gammalt", "nytt-losenord", "nytt-losenord");
    assert.equal(result.ok, true);
  });
  it("visar inte framgång vid providerfel eller saknad bekräftelse", async () => {
    for (const response of [
      { data: { user: null }, error: { message: "fel", code: "invalid_credentials" } },
      { data: { user: null }, error: null },
    ]) {
      const result = await bytLosenord({
        getUser: async () => ({ data: { user: { id: "konto" } }, error: null }),
        updateUser: async () => response,
      }, "gammalt", "nytt-losenord", "nytt-losenord");
      assert.equal(result.ok, false);
    }
  });
});