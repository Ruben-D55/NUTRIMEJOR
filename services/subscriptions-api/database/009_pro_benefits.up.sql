MERGE Features AS target
USING (VALUES
  ('measurements.anthropometry_extended', N'Antropometría ampliada', NULL),
  ('measurements.skinfolds', N'Pliegues cutáneos', NULL),
  ('measurements.circumferences', N'Circunferencias', NULL),
  ('measurements.diameters', N'Diámetros', NULL),
  ('measurements.body_composition', N'Composición corporal', NULL),
  ('clinical.biochemistry_reference', N'Valores bioquímicos de referencia', NULL),
  ('clinical.biochemistry_history', N'Historial bioquímico', NULL),
  ('clinical.biochemistry_comparison', N'Comparación bioquímica inicial vs. actual', NULL),
  ('clinical.biochemistry_charts', N'Gráficos bioquímicos', NULL),
  ('nutrition.requirements_advanced', N'Requerimientos avanzados', NULL),
  ('nutrition.formulas_multiple', N'Diferentes fórmulas nutricionales', NULL),
  ('nutrition.micronutrients', N'Micronutrientes', NULL),
  ('nutrition.adequacy', N'Adecuación nutricional', NULL),
  ('nutrition.fiber_sodium', N'Fibra, sodio y otros nutrientes', NULL),
  ('planning.menu_control', N'Control automático del menú', NULL),
  ('library.foods', N'Biblioteca de alimentos', NULL),
  ('library.recipes', N'Recetas y preparaciones', NULL),
  ('library.menus', N'Biblioteca de menús', NULL),
  ('library.recommendations', N'Recomendaciones y educación nutricional', NULL),
  ('planning.menu_generator', N'Generador de menús', 'runs'),
  ('planning.food_substitution', N'Sustitución de alimentos', NULL),
  ('planning.shopping_list', N'Lista de compras', NULL),
  ('documents.templates_advanced', N'Plantillas avanzadas', NULL),
  ('notifications.alerts', N'Alertas', NULL),
  ('planning.comparison_auto', N'Comparación automática', NULL),
  ('measurements.evolution_charts', N'Gráficos de evolución', NULL),
  ('documents.pdf_professional', N'PDF profesional', 'documents'),
  ('documents.custom_design', N'Diseño personalizado de documentos', NULL),
  ('documents.logo_signature', N'Logo y firma en documentos', NULL),
  ('documents.report_templates', N'Plantillas de informes', NULL),
  ('scheduling.agenda', N'Agenda', NULL),
  ('scheduling.reminders', N'Recordatorios de agenda', NULL),
  ('scheduling.followups', N'Seguimientos', NULL)
) AS source (Code, Nombre, Medida)
ON target.Code=source.Code
WHEN MATCHED THEN UPDATE SET Nombre=source.Nombre, Medida=source.Medida
WHEN NOT MATCHED THEN INSERT (Code, Nombre, Medida)
VALUES (source.Code, source.Nombre, source.Medida);

MERGE PlanFeatures AS target
USING (VALUES
  ('PRO', 'measurements.anthropometry_extended'), ('PRO', 'measurements.skinfolds'),
  ('PRO', 'measurements.circumferences'), ('PRO', 'measurements.diameters'),
  ('PRO', 'measurements.body_composition'), ('PRO', 'clinical.biochemistry_reference'),
  ('PRO', 'clinical.biochemistry_history'), ('PRO', 'clinical.biochemistry_comparison'),
  ('PRO', 'clinical.biochemistry_charts'), ('PRO', 'nutrition.requirements_advanced'),
  ('PRO', 'nutrition.formulas_multiple'), ('PRO', 'nutrition.micronutrients'),
  ('PRO', 'nutrition.adequacy'), ('PRO', 'nutrition.fiber_sodium'),
  ('PRO', 'planning.menu_control'), ('PRO', 'library.foods'), ('PRO', 'library.recipes'),
  ('PRO', 'library.menus'), ('PRO', 'library.recommendations'), ('PRO', 'planning.menu_generator'),
  ('PRO', 'planning.food_substitution'), ('PRO', 'planning.shopping_list'),
  ('PRO', 'documents.templates_advanced'), ('PRO', 'notifications.alerts'),
  ('PRO', 'planning.comparison_auto'), ('PRO', 'measurements.evolution_charts'),
  ('PRO', 'documents.pdf_professional'), ('PRO', 'documents.custom_design'),
  ('PRO', 'documents.logo_signature'), ('PRO', 'documents.report_templates'),
  ('PRO', 'scheduling.agenda'), ('PRO', 'scheduling.reminders'), ('PRO', 'scheduling.followups')
) AS source (PlanCode, FeatureCode)
ON target.PlanCode=source.PlanCode AND target.FeatureCode=source.FeatureCode
WHEN MATCHED THEN UPDATE SET Habilitada=1, LimiteCuota=NULL
WHEN NOT MATCHED THEN INSERT (PlanCode, FeatureCode, Habilitada, LimiteCuota)
VALUES (source.PlanCode, source.FeatureCode, 1, NULL);
