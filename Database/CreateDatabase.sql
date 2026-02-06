-- SQL Script to create the Patient Database with Stored Procedures
-- Run this in SQL Server Management Studio (SSMS)

-- Create the database
CREATE DATABASE PatientDB;
GO

USE PatientDB;
GO

-- Create the Patient table
CREATE TABLE Patient (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    PatientNo VARCHAR(8) NULL,
    FirstName VARCHAR(50) NULL,
    MiddleName VARCHAR(50) NULL,
    LastName VARCHAR(50) NOT NULL,
    SuffixName VARCHAR(10) NULL,
    BirthDate DATETIME NULL,
    Gender VARCHAR(10) NULL,
    InitialDiagnosis VARCHAR(500) NOT NULL
);
GO

-- Create unique index on PatientNo
CREATE UNIQUE INDEX IX_Patient_PatientNo ON Patient(PatientNo) WHERE PatientNo IS NOT NULL;
GO

-- =============================================
-- STORED PROCEDURES
-- =============================================

-- Stored Procedure: Get All Patients
CREATE PROCEDURE sp_GetAllPatients
AS
BEGIN
    SELECT Id, PatientNo, FirstName, MiddleName, LastName, 
           SuffixName, BirthDate, Gender, InitialDiagnosis
    FROM Patient
    ORDER BY Id DESC;
END
GO

-- Stored Procedure: Get Patient By Id
CREATE PROCEDURE sp_GetPatientById
    @Id INT
AS
BEGIN
    SELECT Id, PatientNo, FirstName, MiddleName, LastName, 
           SuffixName, BirthDate, Gender, InitialDiagnosis
    FROM Patient
    WHERE Id = @Id;
END
GO

-- Stored Procedure: Create Patient
CREATE PROCEDURE sp_CreatePatient
    @FirstName VARCHAR(50),
    @MiddleName VARCHAR(50),
    @LastName VARCHAR(50),
    @SuffixName VARCHAR(10),
    @BirthDate DATETIME,
    @Gender VARCHAR(10),
    @InitialDiagnosis VARCHAR(500)
AS
BEGIN
    DECLARE @PatientNo VARCHAR(8);
    DECLARE @NextNumber INT;

    -- Generate PatientNo (format: 00000001)
    SELECT @NextNumber = ISNULL(MAX(CAST(PatientNo AS INT)), 0) + 1 FROM Patient;
    SET @PatientNo = RIGHT('00000000' + CAST(@NextNumber AS VARCHAR(8)), 8);

    -- Insert the new patient
    INSERT INTO Patient (PatientNo, FirstName, MiddleName, LastName, SuffixName, BirthDate, Gender, InitialDiagnosis)
    VALUES (@PatientNo, @FirstName, @MiddleName, @LastName, @SuffixName, @BirthDate, @Gender, @InitialDiagnosis);

    -- Return the created patient
    SELECT Id, PatientNo, FirstName, MiddleName, LastName, 
           SuffixName, BirthDate, Gender, InitialDiagnosis
    FROM Patient
    WHERE Id = SCOPE_IDENTITY();
END
GO

-- Stored Procedure: Update Patient
CREATE PROCEDURE sp_UpdatePatient
    @Id INT,
    @FirstName VARCHAR(50),
    @MiddleName VARCHAR(50),
    @LastName VARCHAR(50),
    @SuffixName VARCHAR(10),
    @BirthDate DATETIME,
    @Gender VARCHAR(10),
    @InitialDiagnosis VARCHAR(500)
AS
BEGIN
    UPDATE Patient
    SET FirstName = @FirstName,
        MiddleName = @MiddleName,
        LastName = @LastName,
        SuffixName = @SuffixName,
        BirthDate = @BirthDate,
        Gender = @Gender,
        InitialDiagnosis = @InitialDiagnosis
    WHERE Id = @Id;

    -- Return number of rows affected
    SELECT @@ROWCOUNT AS RowsAffected;
END
GO

-- Stored Procedure: Delete Patient
CREATE PROCEDURE sp_DeletePatient
    @Id INT
AS
BEGIN
    DELETE FROM Patient WHERE Id = @Id;

    -- Return number of rows affected
    SELECT @@ROWCOUNT AS RowsAffected;
END
GO

-- =============================================
-- SAMPLE DATA (Optional)
-- =============================================
INSERT INTO Patient (PatientNo, FirstName, MiddleName, LastName, Gender, BirthDate, InitialDiagnosis)
VALUES 
('00000001', 'Juan', 'Santos', 'Dela Cruz', 'Male', '1990-05-15', 'Common cold with mild fever'),
('00000002', 'Maria', 'Reyes', 'Santos', 'Female', '1985-08-22', 'Hypertension Stage 1'),
('00000003', 'Pedro', NULL, 'Garcia', 'Male', '2000-01-10', 'Annual physical examination');
GO

PRINT 'Database, table, and stored procedures created successfully!';
