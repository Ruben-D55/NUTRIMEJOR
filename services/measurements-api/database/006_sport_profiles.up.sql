DECLARE @statement NVARCHAR(MAX)=N'';
SELECT @statement=@statement+N'ALTER TABLE '+QUOTENAME(OBJECT_NAME(parent_object_id))+N' DROP CONSTRAINT '+QUOTENAME(name)+N';'
FROM sys.check_constraints WHERE
 (parent_object_id=OBJECT_ID('SportEvaluators') AND definition LIKE '%IsakLevel%') OR
 (parent_object_id=OBJECT_ID('SportAssessments') AND definition LIKE '%ProtocolCode%') OR
 (parent_object_id=OBJECT_ID('SportMeasurements') AND (definition LIKE '%Category%' OR definition LIKE '%Unit%'));
EXEC sp_executesql @statement;
ALTER TABLE SportEvaluators ADD CONSTRAINT CK_SportEvaluator_Level CHECK(IsakLevel IN(1,2,3));
ALTER TABLE SportAssessments ADD CONSTRAINT CK_SportAssessment_Profile CHECK(ProtocolCode IN('ISAK_1','ISAK_2','ISAK_3'));
ALTER TABLE SportMeasurements ADD CONSTRAINT CK_SportMeasurement_Category CHECK(Category IN('basic','skinfold','diameter','length','circumference'));
ALTER TABLE SportMeasurements ADD CONSTRAINT CK_SportMeasurement_Unit CHECK(Unit IN('kg','mm','cm'));
IF COL_LENGTH('SportAssessments','InputSnapshot') IS NULL
 ALTER TABLE SportAssessments ADD InputSnapshot NVARCHAR(MAX) NULL CHECK(InputSnapshot IS NULL OR ISJSON(InputSnapshot)=1);
