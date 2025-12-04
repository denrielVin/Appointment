-- Create medical_notes table for storing appointment medical records
CREATE TABLE IF NOT EXISTS medical_notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    patient_id INT NOT NULL,
    doctor_notes TEXT NOT NULL,
    diagnosis VARCHAR(500),
    treatment_given TEXT,
    recommendations TEXT,
    next_appointment_suggestion VARCHAR(255),
    vital_signs JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES booking(id) ON DELETE CASCADE,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);
