DELETE FROM PlanFeatures WHERE FeatureCode IN('library.sport','nutrition.sport');
DELETE FROM Features WHERE Code IN('library.sport','nutrition.sport');
UPDATE Features SET Nombre=N'Antropometría deportiva' WHERE Code='measurements.sport';
UPDATE Features SET Nombre=N'Planificación deportiva' WHERE Code='planning.sport';
