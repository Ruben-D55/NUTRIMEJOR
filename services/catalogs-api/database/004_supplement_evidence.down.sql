IF EXISTS (SELECT 1 FROM sys.indexes WHERE name='IX_SupplementEvidence_Organization' AND object_id=OBJECT_ID('SupplementEvidence'))
  DROP INDEX IX_SupplementEvidence_Organization ON SupplementEvidence;
IF OBJECT_ID('SupplementEvidence', 'U') IS NOT NULL DROP TABLE SupplementEvidence;
