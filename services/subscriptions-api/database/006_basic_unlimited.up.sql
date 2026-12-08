ALTER TABLE Subscriptions ALTER COLUMN FinPeriodo DATETIME2 NULL;

UPDATE Subscriptions
SET Estado='active', FinPrueba=NULL, FinPeriodo=NULL,
    FechaActualizacion=SYSUTCDATETIME()
WHERE PlanCode='BASIC' AND Estado='trialing';

UPDATE Subscriptions
SET FinPrueba=NULL, FinPeriodo=NULL,
    FechaActualizacion=SYSUTCDATETIME()
WHERE PlanCode='BASIC' AND Estado IN ('active', 'canceled', 'expired');
