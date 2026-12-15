import assert from "node:assert/strict";
import test from "node:test";
import { sportAssessmentInput, calculateSport } from "../src/domain/record.js";

const baseMeasurements = [
  ["skinfold", "chest", 10, "mm"], ["skinfold", "abdomen", 15, "mm"], ["skinfold", "thigh", 12, "mm"],
  ["skinfold", "triceps", 12, "mm"], ["skinfold", "subscapular", 14, "mm"], ["skinfold", "suprailiac", 13, "mm"],
  ["diameter", "humerus_breadth", 7, "cm"], ["diameter", "femur_breadth", 10, "cm"],
  ["circumference", "arm_girth", 32, "cm"], ["circumference", "calf_girth", 38, "cm"],
].map(([category, code, value, unit]) => ({ category, code, value, unit, side: "midline", equipment: "ISAK kit" }));

function referenceCase(protocolCode) {
  return sportAssessmentInput.parse({
    patientId: "f58e9c5e-8ff6-44d7-b16a-c22de422da99",
    evaluatorId: "11111111-1111-4111-8111-111111111111",
    protocolCode,
    sport: "Ciclismo",
    assessedAt: "2026-12-14T12:00:00Z",
    ageYears: 30,
    sex: "male",
    weightKg: 70,
    heightCm: 175,
    muscleMassKg: 32,
    measurements: baseMeasurements,
    performance: { test: "cooper", distanceMeters: 3000, durationMinutes: 12, heartRateBpm: null },
    hydration: { preWeightKg: 70, postWeightKg: 69, fluidIntakeLiters: 0.5, urineLiters: 0, durationMinutes: 60 },
  });
}

for (const protocolCode of ["ISAK_1", "ISAK_2", "ISAK_3"]) {
  test(`reference case ${protocolCode} is reproducible`, () => {
    const input = referenceCase(protocolCode);
    const first = calculateSport(input);
    const second = calculateSport(input);
    assert.deepEqual(first, second);
    assert.equal(first.some((item) => item.formulaCode === "JACKSON_POLLOCK_3_MALE"), true);
    assert.equal(first.some((item) => item.formulaCode === "VO2_MAX_COOPER"), true);
    assert.equal(first.some((item) => item.formulaCode === "SWEAT_RATE"), true);
    assert.equal(first.every((item) => item.validationStatus === "reference_implementation"), true);
  });
}
