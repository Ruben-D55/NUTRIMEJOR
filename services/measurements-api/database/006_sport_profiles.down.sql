-- Refuse a rollback that would discard Sport 3 or basic measurements.
IF EXISTS(SELECT 1 FROM SportEvaluators WHERE IsakLevel=3) OR EXISTS(SELECT 1 FROM SportMeasurements WHERE Category='basic')
  THROW 51000, 'Existen registros Sport nuevos. Exporte y resuelva esos registros antes del rollback.', 1;
ALTER TABLE SportEvaluators DROP CONSTRAINT CK_SportEvaluator_Level;
ALTER TABLE SportAssessments DROP CONSTRAINT CK_SportAssessment_Profile;
ALTER TABLE SportMeasurements DROP CONSTRAINT CK_SportMeasurement_Category, CK_SportMeasurement_Unit;
ALTER TABLE SportEvaluators ADD CONSTRAINT CK_SportEvaluator_LevelLegacy CHECK(IsakLevel IN(1,2));
ALTER TABLE SportAssessments ADD CONSTRAINT CK_SportAssessment_ProfileLegacy CHECK(ProtocolCode IN('ISAK_1','ISAK_2'));
ALTER TABLE SportMeasurements ADD CONSTRAINT CK_SportMeasurement_CategoryLegacy CHECK(Category IN('skinfold','diameter','length','circumference'));
ALTER TABLE SportMeasurements ADD CONSTRAINT CK_SportMeasurement_UnitLegacy CHECK(Unit IN('mm','cm'));
-- Keep InputSnapshot to preserve clinical provenance.
