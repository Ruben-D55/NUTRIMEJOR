INSERT INTO Features (Code, Nombre) VALUES
  ('biochemistry.advanced', N'Bioquímica: referencias, historial, comparación y gráficos'),
  ('nutrition.advanced', N'Requerimientos con fórmulas, micronutrientes, fibra, sodio y adecuación'),
  ('library.advanced', N'Biblioteca de alimentos, recetas, preparaciones, recomendaciones y educación'),
  ('planning.substitutions', N'Sustitución de alimentos'),
  ('planning.shopping', N'Lista de compras'),
  ('planning.analysis', N'Control y comparación automática del menú'),
  ('documents.professional', N'PDF profesional con logo, firma y plantillas de informes'),
  ('scheduling.followup', N'Agenda y seguimientos clínicos');

INSERT INTO PlanFeatures (PlanCode, FeatureCode, Habilitada, LimiteCuota)
SELECT p.Code, f.Code, CASE WHEN p.Code='BASIC' THEN 0 ELSE 1 END,
  CASE WHEN p.Code='BASIC' THEN 0 ELSE NULL END
FROM Plans p CROSS JOIN Features f
WHERE p.Code IN ('BASIC','PRO','SPORT') AND f.Code IN
  ('biochemistry.advanced','nutrition.advanced','library.advanced','planning.substitutions',
   'planning.shopping','planning.analysis','documents.professional','scheduling.followup');
