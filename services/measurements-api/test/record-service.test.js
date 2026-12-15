import assert from "node:assert/strict";
import test from "node:test";
import { RecordService } from "../src/application/record-service.js";
import { calculateSport } from "../src/domain/record.js";

const patientId = "f58e9c5e-8ff6-44d7-b16a-c22de422da99";

test("creates a validated sesión de medición", async () => {
  let received;
  const repository = { create: async (actor, input) => ((received = { actor, input }), { id: "ok" }) };
  const service = new RecordService(repository);
  const actor = { id: 7 };
  const result = await service.create(actor, {
    patientId,
    title: "Registro válido",
    measurements: [
      { type: "weight", value: 70, unit: "kg" },
      { type: "height", value: 175, unit: "cm" },
    ],
  });
  assert.equal(result.id, "ok");
  assert.equal(received.actor.id, 7);
  assert.equal(received.input.calculations[0].formulaCode, "BMI");
  assert.equal(received.input.calculations[0].result, 22.86);
});

test("rejects incompatible anthropometric units", async () => {
  const service = new RecordService({ create: async () => ({}) });
  await assert.rejects(() => service.create({ id: 7 }, {
    patientId,
    title: "Unidades inválidas",
    measurements: [{ type: "height", value: 1.75, unit: "m" }],
  }));
});

test("requires PRO entitlement for advanced anthropometry and preserves formula traceability", async () => {
  const checked = [];
  let stored;
  const service = new RecordService(
    { create: async (_actor, input) => ((stored = input), { id: "advanced" }) },
    { assert: async (organizationId, feature) => checked.push([organizationId, feature]) },
  );
  const result = await service.create({ id: 7, organizationId: patientId }, {
    patientId,
    title: "Composición corporal",
    advancedMeasurements: [
      { category: "skinfold", code: "triceps", value: 12, unit: "mm", side: "right", equipment: "Plicómetro" },
    ],
    bodyComposition: [{
      indicator: "body_fat_percent",
      value: 18.4,
      unit: "%",
      method: "Densitometría por pliegues",
      formulaCode: "CUSTOM_BODY_FAT",
      formulaVersion: "1.0.0",
      formulaSource: "Protocolo validado por la organización",
      inputs: { sumSkinfoldsMm: 42 },
    }],
  });
  assert.equal(result.id, "advanced");
  assert.deepEqual(checked, [[patientId, "measurements.advanced"]]);
  assert.equal(stored.bodyComposition[0].formulaVersion, "1.0.0");
});

test("builds absolute and percentage comparison", async () => {
  const repository = {
    comparison: async () => [{
      metric: "weight",
      unit: "kg",
      initialValue: 80,
      currentValue: 76,
      initialAt: new Date("2026-01-01"),
      currentAt: new Date("2026-02-01"),
      initialSessionId: "a",
      currentSessionId: "b",
    }],
  };
  const service = new RecordService(repository);
  const [comparison] = await service.comparison({ id: 7 }, patientId);
  assert.equal(comparison.absoluteChange, -4);
  assert.equal(comparison.percentageChange, -5);
  assert.equal(comparison.direction, "decrease");
});

test("assistants cannot access clinical measurements", () => {
  const service = new RecordService({ list: async () => [] });
  assert.throws(
    () => service.list({ id: 7, organizationRole: "ASSISTANT" }),
    (error) => error.status === 403 && error.code === "MEASUREMENTS_ACCESS_FORBIDDEN",
  );
});

test("rejects an invalid patient id", () => {
  const service = new RecordService({ list: async () => [] });
  assert.throws(() => service.list({ id: 7 }, "invalid"));
});

test("calculates Sport body composition, somatotype, VO2 and muscle index", async () => {
  const checked = [];
  let stored;
  const service = new RecordService(
    { createSport: async (_actor, input) => ((stored = input), { id: "sport" }) },
    { assert: async (organizationId, feature) => checked.push([organizationId, feature]) },
  );
  const input = {
    patientId,
    evaluatorId: "11111111-1111-4111-8111-111111111111",
    protocolCode: "ISAK_2",
    sport: "Ciclismo",
    trainingPhase: "Base",
    assessedAt: "2026-12-14T12:00:00Z",
    ageYears: 30,
    sex: "male",
    weightKg: 70,
    heightCm: 175,
    muscleMassKg: 32,
    measurements: [
      ["skinfold", "chest", 10, "mm"], ["skinfold", "abdomen", 15, "mm"], ["skinfold", "thigh", 12, "mm"],
      ["skinfold", "triceps", 12, "mm"], ["skinfold", "subscapular", 14, "mm"], ["skinfold", "suprailiac", 13, "mm"],
      ["diameter", "humerus_breadth", 7, "cm"], ["diameter", "femur_breadth", 10, "cm"],
      ["circumference", "arm_girth", 32, "cm"], ["circumference", "calf_girth", 38, "cm"],
    ].map(([category, code, value, unit]) => ({ category, code, value, unit, side: "midline", equipment: "ISAK kit" })),
    performance: { test: "cooper", distanceMeters: 3000, durationMinutes: 12, heartRateBpm: null },
    hydration: null,
  };
  const result = await service.createSport({ id: 7, organizationId: patientId }, input);
  assert.equal(result.id, "sport");
  assert.deepEqual(checked, [[patientId, "measurements.sport"]]);
  assert.equal(stored.calculations.some((item) => item.formulaCode === "VO2_MAX_COOPER"), true);
  assert.equal(stored.calculations.some((item) => item.formulaCode === "SKELETAL_MUSCLE_INDEX"), true);
  assert.equal(stored.calculations.filter((item) => item.formulaCode.startsWith("SOMATOTYPE_")).length, 3);
  assert.equal(stored.calculations.find((item) => item.formulaCode === "VO2_MAX_COOPER").inputs.interpretation.profile, "general_adult_reference");
});

test("calculates Rockport VO2 only with required inputs", () => {
  const result = calculateSport({
    ageYears: 30,
    sex: "female",
    weightKg: 60,
    heightCm: 165,
    bodyFatPercent: null,
    muscleMassKg: null,
    measurements: [],
    performance: { test: "rockport", distanceMeters: null, durationMinutes: 15, heartRateBpm: 150 },
    hydration: null,
  });
  assert.equal(result[0].formulaCode, "VO2_MAX_ROCKPORT");
  assert.equal(result[0].unit, "ml/kg/min");
});

test("accepts ISAK 3 evaluators and rejects incomplete Cooper inputs", async () => {
  let evaluator;
  const service = new RecordService(
    { createEvaluator: async (_actor, input) => ((evaluator = input), { id: "evaluator" }), createSport: async () => ({}) },
    { assert: async () => {} },
  );
  await service.createEvaluator({ id: 7, organizationId: patientId }, {
    displayName: "Evaluador ISAK 3",
    isakLevel: 3,
    accreditationCode: "ISAK3-001",
  });
  assert.equal(evaluator.isakLevel, 3);

  await assert.rejects(() => service.createSport({ id: 7, organizationId: patientId }, {
    patientId,
    evaluatorId: "11111111-1111-4111-8111-111111111111",
    protocolCode: "ISAK_3",
    sport: "Atletismo",
    assessedAt: "2026-12-14T12:00:00Z",
    ageYears: 25,
    sex: "male",
    measurements: [{ category: "skinfold", code: "chest", value: 10, unit: "mm", side: "midline", equipment: "ISAK kit" }],
    performance: { test: "cooper", durationMinutes: 12, distanceMeters: null, heartRateBpm: null },
  }));
});

test("adds a versioned sweat-rate interpretation without changing the result", () => {
  const result = calculateSport({
    ageYears: 30,
    sex: "male",
    weightKg: 70,
    heightCm: 175,
    bodyFatPercent: null,
    muscleMassKg: null,
    measurements: [],
    performance: null,
    hydration: { preWeightKg: 70, postWeightKg: 69, fluidIntakeLiters: 0.5, urineLiters: 0, durationMinutes: 60 },
  });
  assert.equal(result[0].formulaCode, "SWEAT_RATE");
  assert.equal(result[0].result, 1.5);
  assert.equal(result[0].inputs.interpretation.code, "HIGH");
  assert.equal(result[0].inputs.interpretation.version, "1.0.0");
});
