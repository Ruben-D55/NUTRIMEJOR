IF NOT EXISTS (SELECT 1 FROM PlanningFormulaDefinitions WHERE Code='HARRIS_BENEDICT_1918' AND Version='1.0.0')
  INSERT INTO PlanningFormulaDefinitions
    (Code, Version, Name, Expression, ResultUnit, Source, Rounding)
  VALUES
    ('HARRIS_BENEDICT_1918', '1.0.0', N'Harris-Benedict (1918)',
     N'male:66.4730+13.7516*weightKg+5.0033*heightCm-6.7550*ageYears; female:655.0955+9.5634*weightKg+1.8496*heightCm-4.6756*ageYears',
     'kcal/day', N'Harris JA, Benedict FG. PNAS 1918;4:370-373. doi:10.1073/pnas.4.12.370', 0);
ELSE
  UPDATE PlanningFormulaDefinitions SET Active=1 WHERE Code='HARRIS_BENEDICT_1918' AND Version='1.0.0';
