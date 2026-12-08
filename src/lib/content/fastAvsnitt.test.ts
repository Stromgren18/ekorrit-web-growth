import assert from "node:assert/strict";
import { test } from "node:test";

import { fastPlats, medFast } from "./fastAvsnitt.ts";

test("det fasta avsnittet ligger först när ingen plats är sparad", () => {
  assert.deepEqual(medFast(["a", "b"], "om", undefined), ["om", "a", "b"]);
});

test("det fasta avsnittet hamnar på sin sparade plats bland de andra", () => {
  assert.deepEqual(medFast(["a", "b"], "om", 1), ["a", "om", "b"]);
  assert.deepEqual(medFast(["a", "b"], "om", 2), ["a", "b", "om"]);
});

test("en plats utanför listan hålls inom listan", () => {
  assert.equal(fastPlats(9, 2), 2);
  assert.equal(fastPlats(-3, 2), 0);
});
