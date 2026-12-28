import { test } from "node:test";
import assert from "node:assert/strict";
import { isValidRecipe } from "../../src/server/services/factory.ts";
import { availableRarity, randomRoll, rarityForRoll } from "../../src/server/services/packs.ts";

test("pack odds thresholds: Legendary < 0.5, Epic < 3, Rare < 10, Uncommon < 30, else Common", () => {
  const cases: [number, string][] = [
    [0, "Legendary"],
    [0.4999, "Legendary"],
    [0.5, "Epic"],
    [2.9999, "Epic"],
    [3, "Rare"],
    [9.9999, "Rare"],
    [10, "Uncommon"],
    [29.9999, "Uncommon"],
    [30, "Common"],
    [99.9999, "Common"],
  ];
  for (const [roll, rarity] of cases) assert.equal(rarityForRoll(roll), rarity, String(roll));
});

test("random rolls stay in [0, 100) and follow the configured odds", () => {
  const counts: Record<string, number> = { Common: 0, Uncommon: 0, Rare: 0, Epic: 0, Legendary: 0 };
  const draws = 200_000;
  for (let i = 0; i < draws; i++) {
    const roll = randomRoll();
    assert.ok(roll >= 0 && roll < 100);
    counts[rarityForRoll(roll)] += 1;
  }
  const expected = { Common: 0.7, Uncommon: 0.2, Rare: 0.07, Epic: 0.025, Legendary: 0.005 };
  for (const [rarity, p] of Object.entries(expected)) {
    // Five standard deviations: fails by chance far less than once in a million runs.
    const tolerance = 5 * Math.sqrt((p * (1 - p)) / draws);
    assert.ok(Math.abs(counts[rarity] / draws - p) < tolerance, `${rarity}: ${counts[rarity] / draws} vs ${p}`);
  }
});

test("a rarity without cards falls to the closest lower one that has some", () => {
  const from = (rolled: Parameters<typeof availableRarity>[0], ...stocked: string[]) => availableRarity(rolled, (name) => stocked.includes(name));
  assert.equal(from("Rare", "Common", "Uncommon", "Rare", "Epic"), "Rare");
  assert.equal(from("Rare", "Common", "Uncommon", "Epic"), "Uncommon");
  assert.equal(from("Legendary", "Common"), "Common");
  assert.equal(from("Common", "Uncommon", "Legendary"), null, "never upgrades");
});

test("factory recipes", () => {
  const n = (count: number, rarity: "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary") => Array(count).fill(rarity);
  assert.equal(isValidRecipe(n(2, "Common"), "Common"), true);
  assert.equal(isValidRecipe(n(5, "Common"), "Uncommon"), true);
  assert.equal(isValidRecipe(n(2, "Uncommon"), "Uncommon"), true);
  assert.equal(isValidRecipe(n(5, "Uncommon"), "Rare"), true);
  assert.equal(isValidRecipe(n(2, "Rare"), "Rare"), true);
  assert.equal(isValidRecipe(n(5, "Rare"), "Epic"), true);
  assert.equal(isValidRecipe(n(5, "Uncommon"), "Epic"), false, "Epic is made from Rare");
  assert.equal(isValidRecipe(n(2, "Epic"), "Epic"), true);
  assert.equal(isValidRecipe(n(5, "Epic"), "Legendary"), true);
  assert.equal(isValidRecipe(n(2, "Legendary"), "Legendary"), true);

  assert.equal(isValidRecipe(n(3, "Common"), "Uncommon"), false, "old 3-card recipe is gone");
  assert.equal(isValidRecipe(n(3, "Common"), "Common"), false);
  assert.equal(isValidRecipe(n(2, "Common"), "Uncommon"), false);
  assert.equal(isValidRecipe(["Common", "Uncommon"], "Uncommon"), false);
  assert.equal(isValidRecipe([...n(4, "Epic"), "Legendary"], "Legendary"), false);
  assert.equal(isValidRecipe([], "Common"), false);
});
