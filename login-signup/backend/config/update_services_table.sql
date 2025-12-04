-- Add image column to services table if it doesn't exist
ALTER TABLE services ADD COLUMN IF NOT EXISTS image VARCHAR(255) DEFAULT NULL;

-- Insert some sample services if the table is empty
INSERT IGNORE INTO services (id, name, description, duration, price, status) VALUES
(1, 'Prenatal Checkup', 'Regular prenatal checkup including vital signs and fetal monitoring', '30', 100.00, 'active'),
(2, 'Ultrasound', 'Comprehensive ultrasound examination for pregnancy monitoring', '45', 150.00, 'active'),
(3, 'Blood Test', 'Complete blood count and other essential blood tests', '15', 50.00, 'active'),
(4, 'Consultation', 'General medical consultation and health assessment', '20', 75.00, 'active');
