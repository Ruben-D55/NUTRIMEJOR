IF COL_LENGTH('Plans', 'TipoFacturacion') IS NOT NULL
  ALTER TABLE Plans DROP CONSTRAINT DF_Plans_TipoFacturacion;
IF COL_LENGTH('Plans', 'EsDePago') IS NOT NULL
  ALTER TABLE Plans DROP CONSTRAINT DF_Plans_EsDePago;
IF COL_LENGTH('Plans', 'TipoFacturacion') IS NOT NULL
  ALTER TABLE Plans DROP COLUMN TipoFacturacion;
IF COL_LENGTH('Plans', 'EsDePago') IS NOT NULL
  ALTER TABLE Plans DROP COLUMN EsDePago;
