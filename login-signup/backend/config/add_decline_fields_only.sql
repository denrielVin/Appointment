-- Add only the decline reason fields to booking table
ALTER TABLE booking ADD COLUMN decline_reason VARCHAR(255) DEFAULT NULL;
ALTER TABLE booking ADD COLUMN decline_note TEXT DEFAULT NULL;
ALTER TABLE booking ADD COLUMN declined_by VARCHAR(50) DEFAULT NULL;
ALTER TABLE booking ADD COLUMN declined_at TIMESTAMP NULL DEFAULT NULL;
