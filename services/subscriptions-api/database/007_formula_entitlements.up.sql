IF NOT EXISTS (SELECT 1 FROM Features WHERE Code='planning.formulas.pro')
  INSERT INTO Features (Code, Nombre, Medida)
  VALUES ('planning.formulas.pro', N'Fórmulas energéticas PRO', NULL);

MERGE PlanFeatures AS target
USING (VALUES
  ('BASIC', 'planning.formulas.pro', 0, 0),
  ('PRO', 'planning.formulas.pro', 1, NULL),
  ('SPORT', 'planning.formulas.pro', 1, NULL)
) AS source (PlanCode, FeatureCode, Habilitada, LimiteCuota)
ON target.PlanCode=source.PlanCode AND target.FeatureCode=source.FeatureCode
WHEN MATCHED THEN UPDATE SET Habilitada=source.Habilitada, LimiteCuota=source.LimiteCuota
WHEN NOT MATCHED THEN INSERT (PlanCode, FeatureCode, Habilitada, LimiteCuota)
VALUES (source.PlanCode, source.FeatureCode, source.Habilitada, source.LimiteCuota);
