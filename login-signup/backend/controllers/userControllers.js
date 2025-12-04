const db = require("../config/db");

// Get appointments for a user
const getAppointments = (req, res) => {
    const userId = req.user.id;

    const query = `
        SELECT b.*, p.name as patient_name, p.phone as contact_number 
        FROM booking b
        JOIN patients p ON b.user_id = p.user_id
        WHERE b.user_id = ?
        ORDER BY b.date DESC, b.time_slot DESC
    `;

    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(results);
    });
};

// Get Not Available slots for a specific date
const getAvailableSlots = (req, res) => {
    const { date } = req.query;
    
    if (!date) {
        return res.status(400).json({ error: "Date parameter is required" });
    }

    const query = `
        SELECT id, time_slot, status 
        FROM slots 
        WHERE date = ? 
        AND status = 'available'
    `;
    
    db.query(query, [date], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(results);
    });
};

// Get Holiday slots for a specific date
const getHolidaySlots = (req, res) => {
    const { date } = req.query;
    
    if (!date) {
        return res.status(400).json({ error: "Date parameter is required" });
    }

    const query = `
        SELECT id, date, title 
        FROM appointments 
        WHERE date = ? 
        AND status = 'holiday'
    `;
    
    db.query(query, [date], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(results);
    });
};

// Get booked slots for a specific date
const getBookedSlots = (req, res) => {
    const { date } = req.query;
    
    if (!date) {
        return res.status(400).json({ error: "Date parameter is required" });
    }

    const query = `
        SELECT time_slot, status
        FROM slots
        WHERE date = ?
        AND status IN ('booked','not_available','pending')
    `;
    
    db.query(query, [date], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(results);
    });
};

// Get patient profile
const getPatientProfile = (req, res) => {
    const userId = req.user.id;

    const query = `
        SELECT p.*, u.email, p.profile_picture
        FROM patients p
        JOIN users u ON p.user_id = u.id
        WHERE p.user_id = ?
    `;

    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: "Profile not found" });
        }

        res.json(results[0]);
    });
};

// Create or update patient profile
const updatePatientProfile = (req, res) => {
    const { name, email, phone, age, gender, address } = req.body;
    const userId = req.user.id;

    const checkQuery = "SELECT * FROM patients WHERE user_id = ?";
    db.query(checkQuery, [userId], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }

        if (results.length === 0) {
            // Create new profile
            const insertQuery = `
                INSERT INTO patients (user_id, name, email, phone, age, gender, address)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;
            db.query(insertQuery, [userId, name, email, phone, age, gender, address], (err) => {
                if (err) {
                    console.error("Database error:", err);
                    return res.status(500).json({ error: "Database error" });
                }
                res.json({ message: "Profile created successfully" });
            });
        } else {
            // Update existing profile
            const updateQuery = `
                UPDATE patients 
                SET name = ?, email = ?, phone = ?, age = ?, gender = ?, address = ?
                WHERE user_id = ?
            `;
            db.query(updateQuery, [name, email, phone, age, gender, address, userId], (err) => {
                if (err) {
                    console.error("Database error:", err);
                    return res.status(500).json({ error: "Database error" });
                }
                res.json({ message: "Profile updated successfully" });
            });
        }
    });
};

// Get patient appointments
const getPatientAppointments = (req, res) => {
    const userId = req.user.id;
    
    if (!userId) {
        return res.status(401).json({ error: "Unauthorized access" });
    }

    // First check if patient profile exists
    const checkProfileQuery = `
        SELECT * FROM patients 
        WHERE user_id = ? 
        AND user_id IS NOT NULL
    `;

    db.query(checkProfileQuery, [userId], (err, profileResults) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }

        // If no profile exists, return empty appointments
        if (profileResults.length === 0) {
            return res.json([]);
        }

        // If profile exists, get appointments with strict user checking
        const sql = `
            SELECT 
                b.id,
                b.date,
                b.time_slot,
                b.service_type,
                b.request_status,
                b.appointment_status,
                b.user_id,
                b.cancel_reason,
                b.cancel_note,
                b.cancelled_by,
                b.cancelled_at,
                b.decline_reason,
                b.decline_note,
                b.declined_by,
                b.declined_at,
                p.name as patient_name,
                p.phone as contact_number
            FROM booking b
            INNER JOIN patients p ON b.user_id = p.user_id
            WHERE b.user_id = ?
            AND b.user_id IS NOT NULL
            AND p.user_id = ?
            ORDER BY b.date DESC, b.time_slot DESC
        `;

        db.query(sql, [userId, userId], (err, results) => {
            if (err) {
                console.error("Database error:", err);
                return res.status(500).json({ error: "Database error" });
            }

            // Additional verification of results
            const verifiedResults = results.filter(appointment => 
                appointment.user_id === userId
            );

            res.json(verifiedResults);
        });
    });
};

// Book an appointment
const bookAppointment = (req, res) => {
    const userId = req.user.id;
    
    if (!userId) {
        console.log('No user ID found:', req.user);
        return res.status(401).json({ error: "Unauthorized access" });
    }

    const { service_type, date, time_slot, patient_name, follow_up_of_booking_id, follow_up_due_on } = req.body;
    console.log('Booking request received:', { userId, service_type, date, time_slot, patient_name });

    if (!service_type || !date || !time_slot) {
        console.log('Missing required fields:', { service_type, date, time_slot });
        return res.status(400).json({ error: "Please fill in all required fields." });
    }

    // First get patient info
    const getPatientQuery = "SELECT * FROM patients WHERE user_id = ?";
    console.log('Fetching patient info for user:', userId);

    db.query(getPatientQuery, [userId], (err, patients) => {
        if (err) {
            console.error('Error fetching patient:', err);
            return res.status(500).json({ error: "Database error" });
        }

        if (patients.length === 0) {
            console.log('No patient profile found for user:', userId);
            return res.status(400).json({ error: "Please complete your profile first" });
        }

        const patient = patients[0];
        console.log('Found patient:', patient);

        // Prevent double booking: user can have only one upcoming active appointment
        const doubleCheckSql = `
            SELECT COUNT(*) AS cnt
            FROM booking 
            WHERE user_id = ?
              AND date >= CURDATE()
              AND request_status IN ('pending','confirmed')
              AND appointment_status NOT IN ('cancelled','completed')
        `;
        db.query(doubleCheckSql, [userId], (dcErr, dcRes) => {
            if (dcErr) {
                console.error('Error checking existing upcoming appointments:', dcErr);
                return res.status(500).json({ error: "Database error" });
            }
            if ((dcRes?.[0]?.cnt || 0) > 0) {
                return res.status(400).json({ error: "You already have an upcoming appointment. Please complete, cancel, or reschedule it before booking another." });
            }

        // Check if slot is available
        const checkQuery = `
            SELECT * FROM booking 
            WHERE date = ? 
            AND time_slot = ? 
            AND request_status != 'declined'
            AND appointment_status != 'cancelled'
        `;

        db.query(checkQuery, [date, time_slot], (err, results) => {
            if (err) {
                console.error('Error checking slot availability:', err);
                return res.status(500).json({ error: "Database error" });
            }

            if (results.length > 0) {
                console.log('Slot already booked:', results);
                return res.status(400).json({ error: "This time slot is already booked or unavailable." });
            }

            // Insert the new appointment
            const insertQuery = `
                INSERT INTO booking (
                    user_id,
                    patient_name, 
                    contact_number, 
                    service_type, 
                    date, 
                    time_slot, 
                    request_status, 
                    appointment_status
                ) 
                VALUES (?, ?, ?, ?, ?, ?, 'pending', 'null')
            `;

            const values = [
                userId,
                patient.name,
                patient.phone,
                service_type,
                date,
                time_slot
            ];

            db.query(insertQuery, values, (err, result) => {
                if (err) {
                    console.error('Error inserting booking:', err);
                    return res.status(500).json({ error: "Database error" });
                }

                console.log('Booking created successfully:', result);

                // Upsert slot status to pending/booked accordingly to reserve the slot
                const updateSlotsQuery = `
                    INSERT INTO slots (date, time_slot, status, booking_id, user_id)
                    VALUES (?, ?, 'booked', ?, ?)
                    ON DUPLICATE KEY UPDATE 
                      status = VALUES(status),
                      booking_id = VALUES(booking_id),
                      user_id = VALUES(user_id)
                `;

                db.query(updateSlotsQuery, [date, time_slot, result.insertId, userId], (slotErr) => {
                    if (slotErr) {
                        console.error('Error updating slot for booking:', slotErr);
                        // continue without failing the booking
                    }

                    // Optionally link follow-up to this new booking
                    const maybeUpdateFollowUp = (cb) => {
                        if (follow_up_of_booking_id) {
                            const upd = `UPDATE booking SET follow_up_of_booking_id = ?, follow_up_due_on = ? WHERE id = ?`;
                            db.query(upd, [follow_up_of_booking_id, follow_up_due_on || null, result.insertId], () => cb());
                        } else { cb(); }
                    };

                    maybeUpdateFollowUp(() => {
                        res.json({ 
                            message: "Appointment booked successfully",
                            appointmentId: result.insertId
                        });
                    });
                });
            });
        });
        });
    });
};

// Reschedule an existing appointment (patient)
const rescheduleAppointment = (req, res) => {
    const userId = req.user.id;
    const { booking_id, new_date, new_time_slot } = req.body;

    if (!userId) {
        return res.status(401).json({ error: "Unauthorized access" });
    }
    if (!booking_id || !new_date || !new_time_slot) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    // Verify booking belongs to the user
    const getBookingSql = "SELECT * FROM booking WHERE id = ? AND user_id = ?";
    db.query(getBookingSql, [booking_id, userId], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: "Appointment not found" });
        }

        const original = results[0];

        // Check slot conflict for the new schedule
        const conflictSql = `
            SELECT * FROM booking
            WHERE date = ? AND time_slot = ?
              AND request_status != 'declined'
              AND appointment_status != 'cancelled'
              AND id != ?
        `;
        db.query(conflictSql, [new_date, new_time_slot, booking_id], (confErr, confRes) => {
            if (confErr) {
                console.error("Database error:", confErr);
                return res.status(500).json({ error: "Database error" });
            }
            if (confRes.length > 0) {
                return res.status(400).json({ error: "This time slot is already booked or unavailable." });
            }

            // Transaction: update booking, free old slot, reserve new slot
            db.beginTransaction((txErr) => {
                if (txErr) {
                    console.error("Transaction error:", txErr);
                    return res.status(500).json({ error: "Database error" });
                }

                const updateBookingSql = `
                    UPDATE booking
                    SET date = ?, time_slot = ?
                    WHERE id = ? AND user_id = ?
                `;
                db.query(updateBookingSql, [new_date, new_time_slot, booking_id, userId], (updErr, updRes) => {
                    if (updErr) {
                        return db.rollback(() => {
                            console.error("Error updating booking:", updErr);
                            res.status(500).json({ error: "Error updating booking" });
                        });
                    }

                    const freeOldSlotSql = `
                        UPDATE slots SET status = 'available', booking_id = NULL, user_id = NULL
                        WHERE date = ? AND time_slot = ? AND booking_id = ?
                    `;
                    db.query(freeOldSlotSql, [original.date, original.time_slot, booking_id], (freeErr) => {
                        if (freeErr) {
                            return db.rollback(() => {
                                console.error("Error freeing old slot:", freeErr);
                                res.status(500).json({ error: "Error updating old slot" });
                            });
                        }

                        const reserveNewSlotSql = `
                            INSERT INTO slots (date, time_slot, status, booking_id, user_id)
                            VALUES (?, ?, 'booked', ?, ?)
                            ON DUPLICATE KEY UPDATE
                              status = 'booked',
                              booking_id = VALUES(booking_id),
                              user_id = VALUES(user_id)
                        `;
                        db.query(reserveNewSlotSql, [new_date, new_time_slot, booking_id, userId], (resErr) => {
                            if (resErr) {
                                return db.rollback(() => {
                                    console.error("Error reserving new slot:", resErr);
                                    res.status(500).json({ error: "Error reserving new slot" });
                                });
                            }

                            db.commit((commitErr) => {
                                if (commitErr) {
                                    return db.rollback(() => {
                                        console.error("Commit error:", commitErr);
                                        res.status(500).json({ error: "Error finalizing reschedule" });
                                    });
                                }
                                res.json({ message: "Appointment rescheduled successfully" });
                            });
                        });
                    });
                });
            });
        });
    });
};

// Get active services
const getServices = (req, res) => {
    console.log('Fetching active services...'); // Debug log
    const sql = "SELECT * FROM services WHERE status = 'active' ORDER BY name";
    db.query(sql, (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        console.log('Found services:', results); // Debug log
        res.json(results);
    });
};

// Get schedules (holidays and not available dates)
const getSchedules = (req, res) => {
    db.query("SELECT id, title, date AS start, status FROM appointments WHERE status IN ('holiday', 'notavailable')", (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(results);
    });
};

// Cancel an existing appointment (patient)
const cancelAppointment = (req, res) => {
    const userId = req.user.id;
    const { booking_id, cancel_reason, cancel_note } = req.body;

    if (!userId) {
        return res.status(401).json({ error: "Unauthorized access" });
    }
    if (!booking_id) {
        return res.status(400).json({ error: "Missing booking_id" });
    }

    const getBookingSql = "SELECT * FROM booking WHERE id = ? AND user_id = ?";
    db.query(getBookingSql, [booking_id, userId], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: "Appointment not found" });
        }

        const booking = results[0];
        if (["completed", "cancelled"].includes((booking.appointment_status || '').toLowerCase())) {
            return res.status(400).json({ error: "Appointment already completed or cancelled" });
        }

        db.beginTransaction((txErr) => {
            if (txErr) {
                console.error("Transaction error:", txErr);
                return res.status(500).json({ error: "Database error" });
            }

            const updateBooking = `
                UPDATE booking 
                SET request_status = 'cancelled',
                    appointment_status = 'cancelled',
                    cancel_reason = ?,
                    cancel_note = ?,
                    cancelled_by = 'patient',
                    cancelled_at = NOW(),
                    updated_at = NOW()
                WHERE id = ? AND user_id = ?
            `;
            db.query(updateBooking, [cancel_reason || null, cancel_note || null, booking_id, userId], (updErr) => {
                if (updErr) {
                    return db.rollback(() => {
                        console.error("Error cancelling booking:", updErr);
                        res.status(500).json({ error: "Error cancelling booking" });
                    });
                }

                const freeSlot = `
                    UPDATE slots 
                    SET status = 'available', booking_id = NULL
                    WHERE booking_id = ?
                `;
                db.query(freeSlot, [booking_id], (slotErr) => {
                    if (slotErr) {
                        return db.rollback(() => {
                            console.error("Error freeing slot:", slotErr);
                            res.status(500).json({ error: "Error updating slot" });
                        });
                    }

                    db.commit((commitErr) => {
                        if (commitErr) {
                            return db.rollback(() => {
                                console.error("Commit error:", commitErr);
                                res.status(500).json({ error: "Error finalizing cancellation" });
                            });
                        }
                        res.json({ message: "Appointment cancelled" });
                    });
                });
            });
        });
    });
};

// Create waitlist entry
const joinWaitlist = (req, res) => {
    const userId = (req.user && req.user.id) ? req.user.id : null;
    const { service_type, preferred_date, time_window, notes } = req.body;
    if (!service_type || !preferred_date) {
        return res.status(400).json({ error: "service_type and preferred_date are required" });
    }
    const sql = `
        INSERT INTO waitlist (user_id, service_type, preferred_date, time_window, notes)
        VALUES (?, ?, ?, ?, ?)
    `;
    db.query(sql, [userId, service_type, preferred_date, time_window || 'any', notes || null], (err, result) => {
        if (err) {
            console.error('Error creating waitlist entry:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ message: 'Added to waitlist', id: result.insertId });
    });
};

// Submit feedback for a completed appointment
const submitFeedback = (req, res) => {
    const userId = req.user.id;
    const { booking_id, rating, comment } = req.body;
    if (!booking_id || !rating) {
        return res.status(400).json({ error: 'booking_id and rating are required' });
    }
    const getBookingSql = "SELECT * FROM booking WHERE id = ? AND user_id = ?";
    db.query(getBookingSql, [booking_id, userId], (err, rows) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        if (!rows.length) return res.status(404).json({ error: 'Appointment not found' });
        const status = (rows[0].appointment_status || '').toLowerCase();
        if (status !== 'completed') return res.status(400).json({ error: 'Feedback allowed only after completion' });

        const sql = `
            INSERT INTO appointment_feedback (booking_id, user_id, rating, comment)
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment), created_at = CURRENT_TIMESTAMP
        `;
        db.query(sql, [booking_id, userId, rating, comment || null], (iErr) => {
            if (iErr) {
                console.error('Error saving feedback:', iErr);
                return res.status(500).json({ error: 'Database error' });
            }
            db.query('UPDATE booking SET feedback_requested = 1 WHERE id = ?', [booking_id], () => {
                res.json({ message: 'Feedback submitted' });
            });
        });
    });
};

// Upload profile picture
const uploadProfilePicture = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
    }

    const userId = req.user.id;
    const profilePicturePath = req.file.filename; // This will be the filename stored

    // Update the patient's profile_picture field
    const updateQuery = "UPDATE patients SET profile_picture = ? WHERE user_id = ?";
    db.query(updateQuery, [profilePicturePath, userId], (err) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Failed to update profile picture" });
        }
        res.json({ 
            message: "Profile picture updated successfully",
            profile_picture: profilePicturePath
        });
    });
};

module.exports = { 
    getAppointments, 
    getAvailableSlots, 
    getHolidaySlots,
    getBookedSlots, 
    getPatientProfile,
    updatePatientProfile,
    getPatientAppointments,
    bookAppointment,
    rescheduleAppointment,
    cancelAppointment,
    joinWaitlist,
    submitFeedback,
    getServices,
    getSchedules,
    uploadProfilePicture
};
