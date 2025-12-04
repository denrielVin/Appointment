const db = require("../config/db");

// Add medical notes after completing an appointment
const addMedicalNotes = (req, res) => {
    const { 
        booking_id, 
        patient_id, 
        doctor_notes, 
        diagnosis, 
        treatment_given, 
        recommendations, 
        next_appointment_suggestion,
        vital_signs 
    } = req.body;

    if (!booking_id || !doctor_notes) {
        return res.status(400).json({ error: "Missing required fields: booking_id and doctor_notes" });
    }

    // First verify the appointment exists (remove completed check since we want to allow saving during completion)
    const verifyAppointmentSql = `
        SELECT b.*, p.id as patient_table_id FROM booking b
        LEFT JOIN patients p ON b.user_id = p.user_id
        WHERE b.id = ?
    `;

    db.query(verifyAppointmentSql, [booking_id], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: "Appointment not found" });
        }

        const appointment = results[0];
        const actualPatientId = patient_id || appointment.patient_table_id;

        // Check if medical notes already exist for this appointment
        const checkExistingSql = "SELECT id FROM medical_notes WHERE booking_id = ?";
        
        db.query(checkExistingSql, [booking_id], (checkErr, existing) => {
            if (checkErr) {
                console.error("Database error:", checkErr);
                return res.status(500).json({ error: "Database error" });
            }

            const vitalSignsJson = vital_signs ? JSON.stringify(vital_signs) : null;

            if (existing.length > 0) {
                // Update existing notes
                const updateSql = `
                    UPDATE medical_notes 
                    SET doctor_notes = ?, diagnosis = ?, treatment_given = ?, 
                        recommendations = ?, next_appointment_suggestion = ?, 
                        vital_signs = ?, updated_at = NOW()
                    WHERE booking_id = ?
                `;
                
                db.query(updateSql, [
                    doctor_notes, diagnosis, treatment_given, 
                    recommendations, next_appointment_suggestion, 
                    vitalSignsJson, booking_id
                ], (updateErr) => {
                    if (updateErr) {
                        console.error("Database error:", updateErr);
                        return res.status(500).json({ error: "Error updating medical notes" });
                    }
                    res.json({ message: "Medical notes updated successfully" });
                });
            } else {
                // Insert new notes - handle null patient_id for walk-ins
                let insertSql, insertParams;
                
                if (actualPatientId) {
                    insertSql = `
                        INSERT INTO medical_notes 
                        (booking_id, patient_id, doctor_notes, diagnosis, treatment_given, 
                         recommendations, next_appointment_suggestion, vital_signs)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    `;
                    insertParams = [
                        booking_id, actualPatientId, doctor_notes, diagnosis, treatment_given,
                        recommendations, next_appointment_suggestion, vitalSignsJson
                    ];
                } else {
                    // For walk-in patients without patient_id
                    insertSql = `
                        INSERT INTO medical_notes 
                        (booking_id, doctor_notes, diagnosis, treatment_given, 
                         recommendations, next_appointment_suggestion, vital_signs)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    `;
                    insertParams = [
                        booking_id, doctor_notes, diagnosis, treatment_given,
                        recommendations, next_appointment_suggestion, vitalSignsJson
                    ];
                }
                
                db.query(insertSql, insertParams, (insertErr) => {
                    if (insertErr) {
                        console.error("Database error:", insertErr);
                        return res.status(500).json({ error: "Error saving medical notes" });
                    }
                    res.json({ message: "Medical notes saved successfully" });
                });
            }
        });
    });
};

// Get medical notes for a specific appointment
const getMedicalNotesByAppointment = (req, res) => {
    const { booking_id } = req.params;

    const sql = `
        SELECT mn.*, b.date as appointment_date, b.time_slot, b.service_type,
               p.name as patient_name
        FROM medical_notes mn
        JOIN booking b ON mn.booking_id = b.id
        JOIN patients p ON mn.patient_id = p.id
        WHERE mn.booking_id = ?
    `;

    db.query(sql, [booking_id], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: "Medical notes not found" });
        }

        // Parse vital_signs JSON if it exists
        const medicalNote = results[0];
        if (medicalNote.vital_signs) {
            try {
                medicalNote.vital_signs = JSON.parse(medicalNote.vital_signs);
            } catch (parseErr) {
                console.error("Error parsing vital signs:", parseErr);
                medicalNote.vital_signs = null;
            }
        }

        res.json(medicalNote);
    });
};

// Get patient's complete medical history
const getPatientMedicalHistory = (req, res) => {
    const { patient_id } = req.params;

    const sql = `
        SELECT mn.*, b.date as appointment_date, b.time_slot, b.service_type
        FROM medical_notes mn
        JOIN booking b ON mn.booking_id = b.id
        WHERE mn.patient_id = ?
        ORDER BY b.date DESC, b.time_slot DESC
    `;

    db.query(sql, [patient_id], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }

        // Parse vital_signs JSON for each record
        const medicalHistory = results.map(record => {
            if (record.vital_signs) {
                try {
                    record.vital_signs = JSON.parse(record.vital_signs);
                } catch (parseErr) {
                    console.error("Error parsing vital signs:", parseErr);
                    record.vital_signs = null;
                }
            }
            return record;
        });

        res.json(medicalHistory);
    });
};

// Get patient's medical history by user_id (for patient access)
const getMyMedicalHistory = (req, res) => {
    const userId = req.user.id;

    // First get patient_id from user_id
    const getPatientIdSql = "SELECT id FROM patients WHERE user_id = ?";
    
    db.query(getPatientIdSql, [userId], (err, patientResults) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }

        if (patientResults.length === 0) {
            return res.status(404).json({ error: "Patient profile not found" });
        }

        const patientId = patientResults[0].id;
        
        const sql = `
            SELECT mn.*, b.date as appointment_date, b.time_slot, b.service_type
            FROM medical_notes mn
            JOIN booking b ON mn.booking_id = b.id
            WHERE mn.patient_id = ?
            ORDER BY b.date DESC, b.time_slot DESC
        `;

        db.query(sql, [patientId], (historyErr, results) => {
            if (historyErr) {
                console.error("Database error:", historyErr);
                return res.status(500).json({ error: "Database error" });
            }

            // Parse vital_signs JSON for each record
            const medicalHistory = results.map(record => {
                if (record.vital_signs) {
                    try {
                        record.vital_signs = JSON.parse(record.vital_signs);
                    } catch (parseErr) {
                        console.error("Error parsing vital signs:", parseErr);
                        record.vital_signs = null;
                    }
                }
                return record;
            });

            res.json(medicalHistory);
        });
    });
};

// Get medical records for admin - simplified approach copying patient-side logic
const getAdminMedicalRecordsByAppointment = (req, res) => {
    const { booking_id } = req.params;

    const sql = `
        SELECT mn.*, b.date as appointment_date, b.time_slot, b.service_type,
               b.patient_name, b.contact_number, b.user_id,
               p.name as patient_profile_name, p.email, p.phone, p.age, p.gender, p.address, p.blood_type
        FROM medical_notes mn
        JOIN booking b ON mn.booking_id = b.id
        LEFT JOIN patients p ON mn.patient_id = p.id
        WHERE mn.booking_id = ?
    `;

    db.query(sql, [booking_id], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: "Medical notes not found" });
        }

        // Parse vital_signs JSON if it exists
        const medicalNote = results[0];
        if (medicalNote.vital_signs) {
            try {
                medicalNote.vital_signs = JSON.parse(medicalNote.vital_signs);
            } catch (parseErr) {
                console.error("Error parsing vital signs:", parseErr);
                medicalNote.vital_signs = null;
            }
        }

        // Create patient info object
        const patient_info = {
            name: medicalNote.patient_profile_name || medicalNote.patient_name,
            email: medicalNote.email || 'N/A',
            phone: medicalNote.phone || medicalNote.contact_number,
            age: medicalNote.age || 'N/A',
            gender: medicalNote.gender || 'N/A',
            address: medicalNote.address || 'N/A',
            blood_type: medicalNote.blood_type || 'N/A',
            patient_type: medicalNote.user_id ? 'registered' : 'walk_in'
        };

        res.json({
            patient_info: patient_info,
            medical_records: [medicalNote]
        });
    });
};

// Get all medical records for a patient - admin version
const getAdminPatientMedicalHistory = (req, res) => {
    const { patient_id } = req.params;

    const sql = `
        SELECT mn.*, b.date as appointment_date, b.time_slot, b.service_type,
               p.name as patient_profile_name, p.email, p.phone, p.age, p.gender, p.address, p.blood_type
        FROM medical_notes mn
        JOIN booking b ON mn.booking_id = b.id
        LEFT JOIN patients p ON mn.patient_id = p.id
        WHERE mn.patient_id = ?
        ORDER BY b.date DESC, b.time_slot DESC
    `;

    db.query(sql, [patient_id], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: "No medical records found for this patient" });
        }

        // Parse vital_signs JSON for each record
        const medicalHistory = results.map(record => {
            if (record.vital_signs) {
                try {
                    record.vital_signs = JSON.parse(record.vital_signs);
                } catch (parseErr) {
                    console.error("Error parsing vital signs:", parseErr);
                    record.vital_signs = null;
                }
            }
            return record;
        });

        // Create patient info from first record
        const patient_info = {
            name: medicalHistory[0].patient_profile_name,
            email: medicalHistory[0].email || 'N/A',
            phone: medicalHistory[0].phone,
            age: medicalHistory[0].age || 'N/A',
            gender: medicalHistory[0].gender || 'N/A',
            address: medicalHistory[0].address || 'N/A',
            blood_type: medicalHistory[0].blood_type || 'N/A',
            patient_type: 'registered'
        };

        res.json({
            patient_info: patient_info,
            medical_records: medicalHistory
        });
    });
};

module.exports = {
    addMedicalNotes,
    getMedicalNotesByAppointment,
    getPatientMedicalHistory,
    getMyMedicalHistory,
    getAdminMedicalRecordsByAppointment,
    getAdminPatientMedicalHistory
};
