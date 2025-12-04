-- Check if profile_picture column exists in patients table
DESCRIBE patients;

-- Add profile_picture column if it doesn't exist
ALTER TABLE patients 
ADD COLUMN IF NOT EXISTS profile_picture VARCHAR(255) DEFAULT NULL;

-- Verify the column was added
DESCRIBE patients;

-- Check current profile data
SELECT id, user_id, name, profile_picture FROM patients LIMIT 5;
