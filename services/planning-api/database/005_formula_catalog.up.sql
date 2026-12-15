IF NOT EXISTS (SELECT 1 FROM PlanningFormulaDefinitions WHERE Code='HARRIS_BENEDICT_REVISED' AND Version='1.0.0')
  INSERT INTO PlanningFormulaDefinitions
    (Code, Version, Name, Expression, ResultUnit, Source, Rounding)
  VALUES
    ('HARRIS_BENEDICT_REVISED', '1.0.0', N'Harris-Benedict revisada',
     N'88.362 + 13.397*weightKg + 4.799*heightCm - 5.677*ageYears (hombre); 447.593 + 9.247*weightKg + 3.098*heightCm - 4.330*ageYears (mujer)',
     'kcal/day', N'Roza AM, Shizgal HM. Am J Clin Nutr. 1984;40:168-182.', 0);
IF NOT EXISTS (SELECT 1 FROM PlanningFormulaDefinitions WHERE Code='KATCH_MCARDLE' AND Version='1.0.0')
  INSERT INTO PlanningFormulaDefinitions
    (Code, Version, Name, Expression, ResultUnit, Source, Rounding)
  VALUES
    ('KATCH_MCARDLE', '1.0.0', N'Katch-McArdle', N'370 + 21.6*leanMassKg',
     'kcal/day', N'Katch FI, McArdle WD. Nutrition, Weight Control, and Exercise.', 0);
IF NOT EXISTS (SELECT 1 FROM PlanningFormulaDefinitions WHERE Code='CUNNINGHAM' AND Version='1.0.0')
  INSERT INTO PlanningFormulaDefinitions
    (Code, Version, Name, Expression, ResultUnit, Source, Rounding)
  VALUES
    ('CUNNINGHAM', '1.0.0', N'Cunningham', N'500 + 22*leanMassKg',
     'kcal/day', N'Cunningham JJ. Physiological Anthropology. 1980;1:141-146.', 0);
