-- Preserve historical food and menu nutrient references when rolling back.
UPDATE Nutrients SET Active=0 WHERE Code IN
('calcium_mg','iron_mg','potassium_mg','magnesium_mg','zinc_mg','vitamin_c_mg','vitamin_d_ug','vitamin_b12_ug','folate_ug');
