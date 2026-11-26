INSERT INTO Features (Code, Nombre) VALUES
  ('clinical.basic', N'Historia clínica básica, consultas e historial de consultas'),
  ('clinical.background', N'Antecedentes, medicamentos y suplementos'),
  ('patients.profile', N'Gestión de pacientes y datos personales'),
  ('nutrition.basic', N'Estilo de vida y evaluación dietética básica'),
  ('measurements.basic', N'Peso, talla, IMC y antropometría básica'),
  ('measurements.comparison', N'Comparación básica inicial vs. actual'),
  ('measurements.biochemistry', N'Análisis bioquímicos'),
  ('planning.energy', N'Requerimiento energético básico y macronutrientes'),
  ('planning.menu', N'Menú básico y recomendaciones'),
  ('documents.templates', N'Plantillas básicas');

INSERT INTO PlanFeatures (PlanCode, FeatureCode, Habilitada, LimiteCuota)
SELECT p.Code, f.Code, 1, NULL FROM Plans p CROSS JOIN Features f
WHERE p.Code IN ('BASIC','PRO','SPORT') AND f.Code IN ('clinical.basic', 'clinical.background', 'patients.profile', 'nutrition.basic', 'measurements.basic', 'measurements.comparison', 'measurements.biochemistry', 'planning.energy', 'planning.menu', 'documents.templates');
