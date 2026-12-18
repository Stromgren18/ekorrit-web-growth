import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { arLankforhandsvisning } from "./linkPreview.ts";

describe("cookie-rutan vid länkförhandsvisning", () => {
  it("känner igen uttryckligen namngivna förhandsvisningsrobotar", () => {
    for (const agent of [
      "facebookexternalhit/1.1", "Facebot", "meta-externalagent/1.1",
      "meta-externalfetcher/1.1", "LinkedInBot/1.0", "Twitterbot/1.0",
      "Slackbot-LinkExpanding 1.0", "Discordbot/2.0", "TelegramBot",
      "WhatsApp/2.0", "SkypeUriPreview", "Mozilla/5.0 (Applebot/0.1)",
    ]) {
      assert.equal(arLankforhandsvisning(agent), true, agent);
    }
  });

  it("undantar inte vanliga besökare eller apparnas inbyggda webbläsare", () => {
    for (const agent of [
      "", "Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1",
      "Mozilla/5.0 (Linux; Android 15) Chrome/131.0.0.0 Mobile Safari/537.36",
      "Mozilla/5.0 [FBAN/FBIOS;FBAV/490.0.0]", "Mozilla/5.0 Instagram 360.0",
      "Googlebot/2.1", "notfacebookexternalhit", "my-custom-bot",
    ]) {
      assert.equal(arLankforhandsvisning(agent), false, agent);
    }
  });
});