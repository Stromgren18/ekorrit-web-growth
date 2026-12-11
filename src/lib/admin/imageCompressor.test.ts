import { it } from "node:test";
import { strict as assert } from "node:assert";
import { behallOriginal, MAX_SIDA } from "./imageCompressor.ts";

const MB = 1024 * 1024;

it("sparar ett webbanpassat foto orört så att skärpan behålls", () => {
  assert.equal(behallOriginal({ typ: "image/jpeg", bytes: 366_368, storstaSida: 1920 }), true);
  assert.equal(behallOriginal({ typ: "image/webp", bytes: 1.2 * MB, storstaSida: 3840 }), true);
});

it("tillåter bilder upp till 3840 px", () => {
  assert.equal(MAX_SIDA, 3840);
});

it("optimerar bilder som är större än 3840 px eller tyngre än 1,5 MB", () => {
  assert.equal(behallOriginal({ typ: "image/jpeg", bytes: 1 * MB, storstaSida: 6000 }), false);
  assert.equal(behallOriginal({ typ: "image/jpeg", bytes: 8 * MB, storstaSida: 3840 }), false);
});

it("optimerar stora PNG-foton men lämnar små bilder orörda", () => {
  assert.equal(behallOriginal({ typ: "image/png", bytes: 1 * MB, storstaSida: 1920 }), false);
  assert.equal(behallOriginal({ typ: "image/png", bytes: 40 * 1024, storstaSida: 600 }), true);
});
