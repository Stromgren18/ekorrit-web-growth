import { it } from "node:test";
import { strict as assert } from "node:assert";
import { behallOriginal, komprimeraBild, MAX_SIDA } from "./imageCompressor.ts";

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

it("hoppar helt över bildläsning och komprimering när originalfilen krävs", async () => {
  const original = new File([new Uint8Array(2 * MB)], "herobild.jpg", { type: "image/jpeg" });
  const tidigareImage = Object.getOwnPropertyDescriptor(globalThis, "Image");
  let bildlasningar = 0;
  Object.defineProperty(globalThis, "Image", {
    configurable: true,
    value: class {
      constructor() {
        bildlasningar += 1;
      }
    },
  });

  try {
    const resultat = await komprimeraBild(original, true);
    assert.equal(resultat.fil, original);
    assert.equal(resultat.efterBytes, original.size);
    assert.equal(resultat.komprimerad, false);
    assert.equal(bildlasningar, 0);
  } finally {
    if (tidigareImage) Object.defineProperty(globalThis, "Image", tidigareImage);
    else Reflect.deleteProperty(globalThis, "Image");
  }
});
