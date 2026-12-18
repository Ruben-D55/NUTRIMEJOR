DELETE FROM PlanFeatures WHERE PlanCode='SPORT' AND FeatureCode IN (SELECT Code FROM Features WHERE Code LIKE 'sport.%');
DELETE FROM Features WHERE Code LIKE 'sport.%' AND NOT EXISTS (SELECT 1 FROM PlanFeatures WHERE PlanFeatures.FeatureCode=Features.Code);
