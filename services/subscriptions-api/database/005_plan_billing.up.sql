IF COL_LENGTH('Plans', 'EsDePago') IS NULL
BEGIN
  ALTER TABLE Plans ADD EsDePago BIT NOT NULL
    CONSTRAINT DF_Plans_EsDePago DEFAULT 0;
END;

IF COL_LENGTH('Plans', 'TipoFacturacion') IS NULL
BEGIN
  ALTER TABLE Plans ADD TipoFacturacion VARCHAR(20) NOT NULL
    CONSTRAINT DF_Plans_TipoFacturacion DEFAULT 'free_trial';
END;

EXEC sp_executesql N'
UPDATE Plans
SET EsDePago=0, TipoFacturacion=''free_trial'',
    Descripcion=N''Plan gratuito sin límite de tiempo para la gestión clínica esencial.''
WHERE Code=''BASIC'';
UPDATE Plans
SET EsDePago=1, TipoFacturacion=''monthly'',
    Descripcion=N''Plan mensual de pago con automatización, análisis avanzado y mayor capacidad.''
WHERE Code=''PRO'';
UPDATE Plans
SET EsDePago=1, TipoFacturacion=''monthly'',
    Descripcion=N''Plan mensual de pago con funciones Pro y evaluación y planificación deportiva.''
WHERE Code=''SPORT'';';
