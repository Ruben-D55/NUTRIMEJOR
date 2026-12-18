MERGE Features AS target
USING (VALUES
  ('clinical.basic', N'Historia clínica básica', NULL),
  ('clinical.personal_data', N'Datos personales', NULL),
  ('clinical.antecedents', N'Antecedentes', NULL),
  ('clinical.medications', N'Medicamentos', NULL),
  ('clinical.supplements', N'Suplementos', NULL),
  ('clinical.lifestyle', N'Estilo de vida', NULL),
  ('nutrition.dietary_basic', N'Evaluación dietética básica', NULL),
  ('measurements.basic', N'Mediciones básicas', NULL),
  ('measurements.bmi', N'Índice de masa corporal (IMC)', NULL),
  ('measurements.anthropometry_basic', N'Antropometría básica', NULL),
  ('nutrition.energy_basic', N'Requerimiento energético básico', NULL),
  ('nutrition.macronutrients', N'Macronutrientes', NULL),
  ('planning.menu_basic', N'Menú básico', NULL),
  ('planning.recommendations', N'Recomendaciones nutricionales', NULL),
  ('clinical.consultation_history', N'Historial de consultas', NULL),
  ('documents.templates_basic', N'Plantillas básicas', NULL),
  ('measurements.comparison_basic', N'Comparación inicial vs. actual', NULL),
  ('documents.pdf_basic', N'PDF básico', 'documents'),
  ('clinical.biochemical', N'Registro bioquímico', NULL)
) AS source (Code, Nombre, Medida)
ON target.Code=source.Code
WHEN MATCHED THEN UPDATE SET Nombre=source.Nombre, Medida=source.Medida
WHEN NOT MATCHED THEN INSERT (Code, Nombre, Medida)
VALUES (source.Code, source.Nombre, source.Medida);

MERGE PlanFeatures AS target
USING (VALUES
  ('BASIC', 'clinical.basic'), ('BASIC', 'clinical.personal_data'),
  ('BASIC', 'clinical.antecedents'), ('BASIC', 'clinical.medications'),
  ('BASIC', 'clinical.supplements'), ('BASIC', 'clinical.lifestyle'),
  ('BASIC', 'nutrition.dietary_basic'), ('BASIC', 'measurements.basic'),
  ('BASIC', 'measurements.bmi'), ('BASIC', 'measurements.anthropometry_basic'),
  ('BASIC', 'nutrition.energy_basic'), ('BASIC', 'nutrition.macronutrients'),
  ('BASIC', 'planning.menu_basic'), ('BASIC', 'planning.recommendations'),
  ('BASIC', 'clinical.consultation_history'), ('BASIC', 'documents.templates_basic'),
  ('BASIC', 'measurements.comparison_basic'), ('BASIC', 'documents.pdf_basic'),
  ('BASIC', 'clinical.biochemical')
) AS source (PlanCode, FeatureCode)
ON target.PlanCode=source.PlanCode AND target.FeatureCode=source.FeatureCode
WHEN MATCHED THEN UPDATE SET Habilitada=1, LimiteCuota=NULL
WHEN NOT MATCHED THEN INSERT (PlanCode, FeatureCode, Habilitada, LimiteCuota)
VALUES (source.PlanCode, source.FeatureCode, 1, NULL);
