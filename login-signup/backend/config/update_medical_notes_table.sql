-- Update medical_notes table to allow NULL patient_id for walk-in patients
ALTER TABLE medical_notes 
MODIFY COLUMN patient_id INT NULL,
MODIFY COLUMN doctor_notes TEXT NULL;

-- Remove foreign key constraint if it exists and recreate it to allow NULL
ALTER TABLE medical_notes DROP FOREIGN KEY IF EXISTS medical_notes_ibfk_2;
ALTER TABLE medical_notes 
ADD CONSTRAINT medical_notes_ibfk_2 
FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE SET NULL;
