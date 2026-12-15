export type NutritionInputs = {
  weightKg: number;
  heightCm: number;
  ageYears: number;
  sex: "male" | "female";
  activityFactor: number;
  thermicEffectPercent: number;
  carbohydratePercent: number;
  proteinPercent: number;
  fatPercent: number;
  formulaCode?: "MIFFLIN_ST_JEOR" | "HARRIS_BENEDICT_REVISED" | "KATCH_MCARDLE" | "CUNNINGHAM";
  leanMassKg?: number;
  injuryStressFactor?: number;
  energyModel?: "activity_factor" | "sport_tdee";
  neatKcal?: number;
  trainingEnergyKcal?: number;
  sweatRateLitersPerHour?: number;
  trainingDurationMinutes?: number;
  climateAdjustmentPercent?: number;
};

export function nutritionCalculations(input: NutritionInputs) {
  const formulaCode = input.formulaCode || "MIFFLIN_ST_JEOR";
  const heightM = input.heightCm / 100;
  const bmi = input.weightKg / (heightM * heightM);
  const basalEnergy = formulaCode === "HARRIS_BENEDICT_REVISED"
    ? (input.sex === "male"
      ? 88.362 + 13.397 * input.weightKg + 4.799 * input.heightCm - 5.677 * input.ageYears
      : 447.593 + 9.247 * input.weightKg + 3.098 * input.heightCm - 4.330 * input.ageYears)
    : formulaCode === "KATCH_MCARDLE"
      ? 370 + 21.6 * (input.leanMassKg || 0)
      : formulaCode === "CUNNINGHAM"
        ? 500 + 22 * (input.leanMassKg || 0)
        : 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.ageYears
          + (input.sex === "male" ? 5 : -161);
  const activityAdjusted = basalEnergy * input.activityFactor;
  const activityEnergy = input.energyModel === "sport_tdee"
    ? (input.neatKcal ?? activityAdjusted - basalEnergy)
    : activityAdjusted - basalEnergy;
  const trainingEnergy = input.energyModel === "sport_tdee" ? (input.trainingEnergyKcal || 0) : 0;
  const thermicBase = basalEnergy + activityEnergy + trainingEnergy;
  const thermicEffectEnergy = thermicBase * input.thermicEffectPercent / 100;
  const stressFactor = input.injuryStressFactor || 1;
  const totalEnergy = (thermicBase + thermicEffectEnergy) * stressFactor;
  const basalHydrationMl = input.weightKg * 35;
  const trainingHydrationMl = (input.sweatRateLitersPerHour || 0)
    * ((input.trainingDurationMinutes || 0) / 60) * 1000;
  const climateHydrationMl = (basalHydrationMl + trainingHydrationMl)
    * ((input.climateAdjustmentPercent || 0) / 100);
  return {
    formulaCode,
    bmi,
    basalEnergy,
    activityEnergy,
    thermicEffectEnergy,
    trainingEnergy,
    totalEnergy,
    hydration: {
      basalMl: basalHydrationMl,
      trainingMl: trainingHydrationMl,
      climateAdjustmentMl: climateHydrationMl,
      totalMl: basalHydrationMl + trainingHydrationMl + climateHydrationMl,
    },
    macros: {
      carbohydrate: totalEnergy * input.carbohydratePercent / 100 / 4,
      protein: totalEnergy * input.proteinPercent / 100 / 4,
      fat: totalEnergy * input.fatPercent / 100 / 9,
    },
  };
}

export function bmiLabel(value: number) {
  if (!Number.isFinite(value) || value <= 0) return "Sin cálculo";
  if (value < 18.5) return "Bajo peso";
  if (value < 25) return "Rango saludable";
  if (value < 30) return "Sobrepeso";
  return "Obesidad";
}
