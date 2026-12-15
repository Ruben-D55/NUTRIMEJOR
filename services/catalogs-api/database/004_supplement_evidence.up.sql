IF OBJECT_ID('SupplementEvidence', 'U') IS NULL
BEGIN
  CREATE TABLE SupplementEvidence (
    IdSupplementEvidence UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    IdOrganizacion UNIQUEIDENTIFIER NOT NULL,
    IdNutricionista INT NOT NULL,
    Name NVARCHAR(200) NOT NULL,
    Form NVARCHAR(120) NOT NULL,
    EvidenceLevel VARCHAR(20) NOT NULL CHECK (EvidenceLevel IN ('A','B','C','insufficient')),
    SourceReference NVARCHAR(1000) NOT NULL,
    SourceDate DATE NULL,
    DoseMin DECIMAL(18,6) NULL CHECK (DoseMin IS NULL OR DoseMin >= 0),
    DoseMax DECIMAL(18,6) NULL CHECK (DoseMax IS NULL OR DoseMax >= 0),
    DoseUnit NVARCHAR(40) NULL,
    Contraindications NVARCHAR(MAX) NOT NULL DEFAULT '[]' CHECK (ISJSON(Contraindications)=1),
    Interactions NVARCHAR(MAX) NOT NULL DEFAULT '[]' CHECK (ISJSON(Interactions)=1),
    Notes NVARCHAR(2000) NULL,
    Version INT NOT NULL DEFAULT 1,
    Active BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT CK_SupplementEvidence_DoseRange CHECK (DoseMin IS NULL OR DoseMax IS NULL OR DoseMin <= DoseMax)
  );
  CREATE INDEX IX_SupplementEvidence_Organization ON SupplementEvidence (IdOrganizacion, Active, Name);
END;
