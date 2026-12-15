import assert from "node:assert/strict";
import test from "node:test";
import { normalizeFoods } from "../scripts/normalize-fooddata-central.mjs";

test("normalizes USDA nutrients, portions and provenance", () => {
  const [food] = normalizeFoods({ foods: [{
    fdcId: 123,
    description: "Oats",
    foodCategory: "Cereal",
    foodNutrients: [
      { nutrientId: 1008, amount: 380 },
      { nutrientId: 203, amount: 13 },
      { nutrientId: 9999, amount: 1 },
    ],
    foodPortions: [{ gramWeight: 80, portionDescription: "1 cup" }],
  }] });
  assert.equal(food.scope, "GLOBAL");
  assert.equal(food.licenseName, "CC0 1.0 Universal (USDA FoodData Central)");
  assert.deepEqual(food.nutrients.map((item) => item.nutrientCode), ["energy_kcal", "protein_g"]);
  assert.deepEqual(food.portions, [{ name: "1 cup", grams: 80 }]);
});

test("deduplicates FoodData Central records by external id", () => {
  const foods = normalizeFoods([{ fdcId: 1, description: "A" }, { fdcId: 1, description: "A duplicate" }]);
  assert.equal(foods.length, 1);
});
