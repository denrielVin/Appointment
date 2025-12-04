-- Add decline reason fields to booking table if they don't exist
ALTER TABLE booking ADD COLUMN IF NOT EXISTS decline_reason VARCHAR(255) DEFAULT NULL;
ALTER TABLE booking ADD COLUMN IF NOT EXISTS decline_note TEXT DEFAULT NULL;
ALTER TABLE booking ADD COLUMN IF NOT EXISTS declined_by VARCHAR(50) DEFAULT NULL;
ALTER TABLE booking ADD COLUMN IF NOT EXISTS declined_at TIMESTAMP NULL DEFAULT NULL;

-- Add cancelled_by field if it doesn't exist
ALTER TABLE booking ADD COLUMN IF NOT EXISTS cancelled_by VARCHAR(50) DEFAULT NULL;
