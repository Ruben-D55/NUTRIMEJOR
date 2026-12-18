DELETE FROM PlanFeatures WHERE PlanCode='PRO' AND FeatureCode IN (
  'measurements.anthropometry_extended','measurements.skinfolds','measurements.circumferences','measurements.diameters','measurements.body_composition',
  'clinical.biochemistry_reference','clinical.biochemistry_history','clinical.biochemistry_comparison','clinical.biochemistry_charts',
  'nutrition.requirements_advanced','nutrition.formulas_multiple','nutrition.micronutrients','nutrition.adequacy','nutrition.fiber_sodium','planning.menu_control',
  'library.foods','library.recipes','library.menus','library.recommendations','planning.menu_generator','planning.food_substitution','planning.shopping_list',
  'documents.templates_advanced','notifications.alerts','planning.comparison_auto','measurements.evolution_charts','documents.pdf_professional',
  'documents.custom_design','documents.logo_signature','documents.report_templates','scheduling.agenda','scheduling.reminders','scheduling.followups'
);
DELETE FROM Features WHERE Code IN (
  'measurements.anthropometry_extended','measurements.skinfolds','measurements.circumferences','measurements.diameters','measurements.body_composition',
  'clinical.biochemistry_reference','clinical.biochemistry_history','clinical.biochemistry_comparison','clinical.biochemistry_charts',
  'nutrition.requirements_advanced','nutrition.formulas_multiple','nutrition.micronutrients','nutrition.adequacy','nutrition.fiber_sodium','planning.menu_control',
  'library.foods','library.recipes','library.menus','library.recommendations','planning.menu_generator','planning.food_substitution','planning.shopping_list',
  'documents.templates_advanced','notifications.alerts','planning.comparison_auto','measurements.evolution_charts','documents.pdf_professional',
  'documents.custom_design','documents.logo_signature','documents.report_templates','scheduling.agenda','scheduling.reminders','scheduling.followups'
) AND NOT EXISTS (SELECT 1 FROM PlanFeatures WHERE PlanFeatures.FeatureCode=Features.Code);
