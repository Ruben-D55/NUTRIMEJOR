DELETE FROM PlanFeatures WHERE PlanCode='BASIC' AND FeatureCode IN (
  'clinical.basic','clinical.personal_data','clinical.antecedents','clinical.medications',
  'clinical.supplements','clinical.lifestyle','nutrition.dietary_basic','measurements.basic',
  'measurements.bmi','measurements.anthropometry_basic','nutrition.energy_basic',
  'nutrition.macronutrients','planning.menu_basic','planning.recommendations',
  'clinical.consultation_history','documents.templates_basic','measurements.comparison_basic',
  'documents.pdf_basic','clinical.biochemical'
);
DELETE FROM Features WHERE Code IN (
  'clinical.basic','clinical.personal_data','clinical.antecedents','clinical.medications',
  'clinical.supplements','clinical.lifestyle','nutrition.dietary_basic','measurements.basic',
  'measurements.bmi','measurements.anthropometry_basic','nutrition.energy_basic',
  'nutrition.macronutrients','planning.menu_basic','planning.recommendations',
  'clinical.consultation_history','documents.templates_basic','measurements.comparison_basic',
  'documents.pdf_basic','clinical.biochemical'
) AND NOT EXISTS (SELECT 1 FROM PlanFeatures WHERE PlanFeatures.FeatureCode=Features.Code);
