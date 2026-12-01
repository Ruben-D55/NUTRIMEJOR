INSERT INTO Features(Code,Nombre) VALUES
 ('library.sport',N'Biblioteca Sport: preparaciones pre, intra y post-entreno y comidas del día'),
 ('nutrition.sport',N'Cálculos por kg, métodos configurables, hidratación y estrategias deportivas');
INSERT INTO PlanFeatures(PlanCode,FeatureCode,Habilitada,LimiteCuota)
SELECT p.Code,f.Code,CASE WHEN p.Code='SPORT' THEN 1 ELSE 0 END,CASE WHEN p.Code='SPORT' THEN NULL ELSE 0 END
FROM Plans p CROSS JOIN Features f WHERE p.Code IN('BASIC','PRO','SPORT') AND f.Code IN('library.sport','nutrition.sport');
UPDATE Features SET Nombre=N'Antropometría deportiva: perfiles ISAK 1, 2 y 3, evaluadores, evolución e historial' WHERE Code='measurements.sport';
UPDATE Features SET Nombre=N'Generador Sport por categorías, análisis de metas y edición manual' WHERE Code='planning.sport';
