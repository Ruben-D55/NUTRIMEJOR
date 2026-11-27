MERGE Nutrients AS target
USING (VALUES
  ('calcium_mg', N'Calcio', 'mg', 'mineral'),
  ('iron_mg', N'Hierro', 'mg', 'mineral'),
  ('potassium_mg', N'Potasio', 'mg', 'mineral'),
  ('magnesium_mg', N'Magnesio', 'mg', 'mineral'),
  ('zinc_mg', N'Zinc', 'mg', 'mineral'),
  ('vitamin_c_mg', N'Vitamina C', 'mg', 'vitamin'),
  ('vitamin_d_ug', N'Vitamina D', 'ug', 'vitamin'),
  ('vitamin_b12_ug', N'Vitamina B12', 'ug', 'vitamin'),
  ('folate_ug', N'Folato', 'ug', 'vitamin')
) AS source (Code, Name, Unit, NutrientGroup)
ON target.Code=source.Code
WHEN MATCHED THEN UPDATE SET Active=1
WHEN NOT MATCHED THEN INSERT (Code, Name, Unit, NutrientGroup, DecimalPlaces)
VALUES (source.Code, source.Name, source.Unit, source.NutrientGroup, 3);
