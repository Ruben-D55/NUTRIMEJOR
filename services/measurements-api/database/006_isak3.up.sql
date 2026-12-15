DECLARE @constraint sysname;
DECLARE @sql nvarchar(4000);
SELECT @constraint = name FROM sys.check_constraints
  WHERE parent_object_id = OBJECT_ID('SportEvaluators') AND definition LIKE '%IsakLevel%';
IF @constraint IS NOT NULL BEGIN SET @sql = N'ALTER TABLE SportEvaluators DROP CONSTRAINT ' + QUOTENAME(@constraint); EXEC sp_executesql @sql; END;

SET @constraint = NULL;
SELECT @constraint = name FROM sys.check_constraints
  WHERE parent_object_id = OBJECT_ID('SportAssessments') AND definition LIKE '%ProtocolCode%';
IF @constraint IS NOT NULL BEGIN SET @sql = N'ALTER TABLE SportAssessments DROP CONSTRAINT ' + QUOTENAME(@constraint); EXEC sp_executesql @sql; END;

IF EXISTS (SELECT 1 FROM sys.objects WHERE object_id = OBJECT_ID('SportEvaluators') AND type = 'U')
  ALTER TABLE SportEvaluators ADD CONSTRAINT CK_SportEvaluators_IsakLevel CHECK (IsakLevel IN (1,2,3));

IF EXISTS (SELECT 1 FROM sys.objects WHERE object_id = OBJECT_ID('SportAssessments') AND type = 'U')
  ALTER TABLE SportAssessments ADD CONSTRAINT CK_SportAssessments_ProtocolCode CHECK (ProtocolCode IN ('ISAK_1','ISAK_2','ISAK_3'));
