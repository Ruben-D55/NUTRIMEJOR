import assert from "node:assert/strict";
import test from "node:test";
import { RecordService } from "../src/application/record-service.js";
import { calculateHydration, calculateRequirements, requirementSchema } from "../src/domain/record.js";

const patientId = "f58e9c5e-8ff6-44d7-b16a-c22de422da99";
const foodId = "4bd49bf1-95f7-4762-a3c5-cdd064812d31";

function validInput() {
  return {
    patientId,
    title: "Plan válido",
    requirement: {
      weightKg: 70,
      heightCm: 175,
      ageYears: 30,
      sex: "male",
      activityFactor: 1.2,
      thermicEffectPercent: 10,
      macroPercentages: { carbohydrate: 50, protein: 20, fat: 30 },
    },
    mealDistribution: [{ mealType: "Desayuno", percentEnergy: 100 }],
    days: [{
      label: "Día 1",
      meals: [{ mealType: "Desayuno", items: [{ catalogType: "food", catalogId: foodId, amount: 200, amountUnit: "g" }] }],
    }],
  };
}

test("creates a validated plan alimentario", async () => {
  let received;
  const repository = { create: async (actor, input) => ((received = { actor, input }), { id: "ok" }) };
  const catalogs = {
    getFood: async () => ({
      id: foodId,
      name: "Avena",
      category: "Cereales",
      version: 1,
      nutrients: [{ nutrientCode: "energy_kcal", nutrientName: "Energía", unit: "kcal", amountPer100g: 100 }],
    }),
  };
  const service = new RecordService(repository, catalogs);
  const actor = { id: 7 };
  const result = await service.create(actor, validInput());
  assert.equal(result.id, "ok");
  assert.equal(received.actor.id, 7);
  assert.equal(received.input.requirements.formulaCode, "MIFFLIN_ST_JEOR");
  assert.equal(received.input.requirements.totalEnergy, 2176.35);
  assert.equal(received.input.days[0].analysis.totals[0].amount, 200);
});

test("rejects macro percentages that do not sum one hundred", async () => {
  const service = new RecordService({ create: async () => ({}) }, { getFood: async () => ({}) });
  const input = validInput();
  input.requirement.macroPercentages.fat = 20;
  await assert.rejects(() => service.create({ id: 7 }, input));
});

test("never includes a contraindicated catalog item", async () => {
  const service = new RecordService(
    { create: async () => ({}) },
    {
      getFood: async () => ({
        id: foodId,
        name: "Maní tostado",
        category: "Frutos secos",
        version: 1,
        nutrients: [],
      }),
    },
  );
  const input = validInput();
  input.restrictions = [{ type: "allergy", value: "mani" }];
  await assert.rejects(
    () => service.create({ id: 7 }, input),
    (error) => error.status === 422 && error.code === "PLAN_RESTRICTION_VIOLATION",
  );
});

test("ranks safe food substitutions and removes allergy matches", async () => {
  const safeId = "11111111-1111-4111-8111-111111111111";
  const unsafeId = "22222222-2222-4222-8222-222222222222";
  const foods = {
    [foodId]: { id: foodId, name: "Avena", nutrients: [{ nutrientCode: "energy_kcal", nutrientName: "Energía", unit: "kcal", amountPer100g: 100 }] },
    [safeId]: { id: safeId, name: "Quinua", nutrients: [{ nutrientCode: "energy_kcal", nutrientName: "Energía", unit: "kcal", amountPer100g: 120 }] },
    [unsafeId]: { id: unsafeId, name: "Maní", nutrients: [{ nutrientCode: "energy_kcal", nutrientName: "Energía", unit: "kcal", amountPer100g: 100 }] },
  };
  let recorded;
  const service = new RecordService(
    { recordSubstitutions: async (_actor, _input, result) => { recorded = result; } },
    { getFood: async (id) => foods[id] },
  );
  const result = await service.substitutions({ id: 7 }, {
    patientId, original: { catalogType: "food", catalogId: foodId, amount: 100, amountUnit: "g" },
    candidates: [{ catalogType: "food", catalogId: unsafeId }, { catalogType: "food", catalogId: safeId }],
    restrictions: [{ type: "allergy", value: "mani" }],
  });
  assert.equal(result.alternatives.length, 1);
  assert.equal(result.alternatives[0].name, "Quinua");
  assert.equal(recorded.length, 1);
});

test("assistants cannot access meal plans", () => {
  const service = new RecordService({ list: async () => [] });
  assert.throws(
    () => service.list({ id: 7, organizationRole: "ASSISTANT" }),
    (error) => error.status === 403 && error.code === "PLANNING_ACCESS_FORBIDDEN",
  );
});

test("rejects an invalid patient id", () => {
  const service = new RecordService({ list: async () => [] });
  assert.throws(() => service.list({ id: 7 }, "invalid"));
});

test("calculates Harris-Benedict revisada with versioned provenance", () => {
  const result = calculateRequirements({
    weightKg: 70, heightCm: 175, ageYears: 30, sex: "male",
    formulaCode: "HARRIS_BENEDICT_REVISED", activityFactor: 1.2,
    thermicEffectPercent: 10, injuryStressFactor: 1,
    energyModel: "activity_factor", neatKcal: null, trainingEnergyKcal: null,
    macroMode: "percentage", macroPercentages: { carbohydrate: 50, protein: 20, fat: 30 }, macroGramsPerKg: null,
  });
  assert.equal(result.formulaCode, "HARRIS_BENEDICT_REVISED");
  assert.equal(result.formulaVersion, "1.0.0");
  assert.equal(result.basalEnergy, 1695.667);
  assert.equal(result.source.includes("Roza"), true);
});

test("requires lean mass for Katch-McArdle and calculates Sport TDEE breakdown", () => {
  assert.throws(() => requirementSchema.parse({
    weightKg: 70, heightCm: 175, ageYears: 30, sex: "male",
    formulaCode: "KATCH_MCARDLE", activityFactor: 1.2,
    thermicEffectPercent: 10, injuryStressFactor: 1,
    energyModel: "activity_factor", neatKcal: null, trainingEnergyKcal: null,
    macroMode: "percentage", macroPercentages: { carbohydrate: 50, protein: 20, fat: 30 }, macroGramsPerKg: null,
  }));
  const result = calculateRequirements({
    weightKg: 70, heightCm: 175, ageYears: 30, sex: "male",
    formulaCode: "CUNNINGHAM", leanMassKg: 56, activityFactor: 1.2,
    thermicEffectPercent: 10, injuryStressFactor: 1,
    energyModel: "sport_tdee", neatKcal: 500, trainingEnergyKcal: 700,
    macroMode: "grams_per_kg", macroPercentages: { carbohydrate: 50, protein: 20, fat: 30 },
    macroGramsPerKg: { carbohydrate: 6, protein: 1.8, fat: 1 },
  });
  assert.equal(result.basalEnergy, 1732);
  assert.equal(result.tdee.neatEnergy, 500);
  assert.equal(result.tdee.trainingEnergy, 700);
  assert.equal(result.macros[0].gramsPerKg, 6);
});

test("calculates baseline and training hydration", () => {
  const result = calculateHydration({ weightKg: 70, sweatRateLitersPerHour: 1, durationMinutes: 90, climateAdjustmentPercent: 10 });
  assert.equal(result.basalMl, 2450);
  assert.equal(result.trainingMl, 1500);
  assert.equal(result.totalMl, 4345);
});
