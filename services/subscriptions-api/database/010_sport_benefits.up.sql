MERGE Features AS target
USING (VALUES
  ('sport.isak1', N'Perfil antropométrico ISAK 1', NULL),
  ('sport.isak2', N'Perfil antropométrico ISAK 2', NULL),
  ('sport.isak3', N'Perfil antropométrico ISAK 3', NULL),
  ('sport.profile_measures', N'Medidas según perfil ISAK', NULL),
  ('sport.anthropometry_comparison', N'Comparación antropométrica deportiva', NULL),
  ('sport.evolution', N'Evolución deportiva', NULL),
  ('sport.charts', N'Gráficos deportivos', NULL),
  ('sport.evaluator_registry', N'Registro del evaluador', NULL),
  ('sport.history', N'Historial antropométrico deportivo', NULL),
  ('sport.requirements', N'Requerimientos deportivos', NULL),
  ('sport.energy_expenditure', N'Gasto energético deportivo', NULL),
  ('sport.macronutrients', N'Macronutrientes deportivos', NULL),
  ('sport.calculations_per_kg', N'Cálculos por kilogramo', NULL),
  ('sport.hydration', N'Hidratación', NULL),
  ('sport.training_strategies', N'Estrategias alrededor del entrenamiento', NULL),
  ('sport.configurable_formulas', N'Métodos y fórmulas configurables', NULL),
  ('sport.library.pre_workout', N'Biblioteca PRE-ENTRENO', NULL),
  ('sport.library.intra_workout', N'Biblioteca INTRA-ENTRENO', NULL),
  ('sport.library.post_workout', N'Biblioteca POST-ENTRENO', NULL),
  ('sport.library.breakfast', N'Biblioteca DESAYUNO', NULL),
  ('sport.library.lunch', N'Biblioteca ALMUERZO', NULL),
  ('sport.library.snack', N'Biblioteca MERIENDA', NULL),
  ('sport.library.dinner', N'Biblioteca CENA', NULL),
  ('sport.library.sport_snack', N'Biblioteca SNACK DEPORTIVO', NULL),
  ('sport.library.custom_preparations', N'Preparaciones propias del nutricionista', NULL),
  ('sport.generator', N'Generador automático SPORT', 'runs'),
  ('sport.random_combinations', N'Combinaciones aleatorias de preparaciones', NULL),
  ('sport.nutrient_analysis', N'Análisis automático de kcal y nutrientes', NULL),
  ('sport.goal_validation', N'Validación contra objetivos deportivos', NULL),
  ('sport.alternative_proposals', N'Propuestas alternativas si no cumple objetivos', NULL),
  ('sport.manual_editing', N'Edición manual del resultado SPORT', NULL)
) AS source (Code, Nombre, Medida)
ON target.Code=source.Code
WHEN MATCHED THEN UPDATE SET Nombre=source.Nombre, Medida=source.Medida
WHEN NOT MATCHED THEN INSERT (Code, Nombre, Medida)
VALUES (source.Code, source.Nombre, source.Medida);

MERGE PlanFeatures AS target
USING (SELECT 'SPORT' AS PlanCode, Code AS FeatureCode FROM Features WHERE Code LIKE 'sport.%') AS source
ON target.PlanCode=source.PlanCode AND target.FeatureCode=source.FeatureCode
WHEN MATCHED THEN UPDATE SET Habilitada=1, LimiteCuota=NULL
WHEN NOT MATCHED THEN INSERT (PlanCode, FeatureCode, Habilitada, LimiteCuota)
VALUES (source.PlanCode, source.FeatureCode, 1, NULL);
