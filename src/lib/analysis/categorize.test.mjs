// Unit tests with Node's built-in test runner:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { categorize, detectPriority, textSimilarity } from "./categorize.js";
import { hammingDistance, distanceMeters } from "./geo.js";

const CATS = {
  ROADS: { keywords: ["road", "pothole"] },
  WATER: { keywords: ["water", "leak", "pipe"] },
  OTHER: { keywords: [] },
};

test("categorises by keywords", () => {
  assert.equal(categorize("Huge pothole on the main road", CATS).category, "ROADS");
  assert.equal(categorize("Water pipe leak near my house", CATS).category, "WATER");
});

test("falls back to OTHER when nothing matches", () => {
  assert.deepEqual(categorize("Something odd happened", CATS), { category: "OTHER", confidence: 0 });
});

test("detects priority", () => {
  assert.equal(detectPriority("Live wire hanging, very dangerous for children"), "HIGH");
  assert.equal(detectPriority("Minor paint issue"), "LOW");
  assert.equal(detectPriority("Streetlight not working"), "MEDIUM");
});

test("text similarity", () => {
  assert.ok(textSimilarity("garbage dumped near park gate", "garbage dumped near the park gate") > 0.7);
  assert.ok(textSimilarity("garbage near park", "water leak on road") < 0.2);
});

test("hamming & distance helpers", () => {
  assert.equal(hammingDistance("ffffffffffffffff", "ffffffffffffffff"), 0);
  assert.equal(hammingDistance("0000000000000000", "000000000000000f"), 4);
  assert.ok(Math.abs(distanceMeters(28.6139, 77.209, 28.6139, 77.219) - 977) < 10);
});
