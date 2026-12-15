#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";

const nutrientMap = new Map([
  ["1008", ["energy_kcal", "kcal"]],
  ["203", ["protein_g", "g"]],
  ["204", ["fat_g", "g"]],
  ["205", ["carbohydrate_g", "g"]],
  ["291", ["fiber_g", "g"]],
  ["307", ["sodium_mg", "mg"]],
]);

export function normalizeFood(food) {
  const nutrients = (food.foodNutrients || []).flatMap((nutrient) => {
    const number = String(nutrient.nutrientId ?? nutrient.nutrientNumber ?? nutrient.number ?? "");
    const mapped = nutrientMap.get(number);
    if (!mapped || nutrient.amount === null || nutrient.amount === undefined) return [];
    return [{ nutrientCode: mapped[0], amountPer100g: Number(nutrient.amount), sourceReference: `USDA FoodData Central FDC ${food.fdcId}` }];
  });
  const portions = (food.foodPortions || []).flatMap((portion) => {
    const grams = Number(portion.gramWeight);
    if (!Number.isFinite(grams) || grams <= 0) return [];
    const name = String(portion.portionDescription || portion.modifier || portion.measureUnit?.name || "Porción").trim();
    return [{ name: name || "Porción", grams }];
  });
  return {
    name: String(food.description || food.lowercaseDescription || "").trim(),
    category: String(food.foodCategory || "Sin categoría").trim(),
    description: food.additionalDescriptions ? String(food.additionalDescriptions).slice(0, 1000) : null,
    brand: food.brandOwner || food.brandName || null,
    scope: "GLOBAL",
    sourceName: "USDA FoodData Central",
    sourceReference: `https://fdc.nal.usda.gov/fdc-app.html#/food-details/${food.fdcId}`,
    licenseName: "CC0 1.0 Universal (USDA FoodData Central)",
    nutrients,
    portions,
    externalId: String(food.fdcId ?? ""),
  };
}

export function normalizeFoods(payload) {
  const source = Array.isArray(payload) ? payload : payload.foods;
  if (!Array.isArray(source)) throw new Error("El archivo debe contener un arreglo de alimentos o la propiedad foods.");
  const seen = new Set();
  return source.flatMap((food) => {
    const normalized = normalizeFood(food);
    const key = normalized.externalId || normalized.name.toLowerCase();
    if (!normalized.name || seen.has(key)) return [];
    seen.add(key);
    return [normalized];
  });
}

async function main() {
  const [inputPath, outputPath = "fooddata-central.normalized.json"] = process.argv.slice(2);
  if (!inputPath) throw new Error("Uso: node scripts/normalize-fooddata-central.mjs <fooddata.json> [salida.json]");
  const payload = JSON.parse(await fs.readFile(inputPath, "utf8"));
  const foods = normalizeFoods(payload);
  await fs.writeFile(outputPath, `${JSON.stringify({ source: "USDA FoodData Central", license: "CC0 1.0 Universal", foods }, null, 2)}\n`);
  console.log(`Normalizados ${foods.length} alimentos en ${path.resolve(outputPath)}`);
}

if (import.meta.url === `file://${process.argv[1].replaceAll("\\", "/")}`) await main();
