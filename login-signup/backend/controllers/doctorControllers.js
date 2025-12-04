const db = require("../config/db");

// Get all appointments for doctor view
const getDoctorAppointments = (req, res) => {
  const sql = `
    SELECT 
      b.id,
      b.patient_name,
      b.date,
      b.time_slot,
      b.request_status,
      b.appointment_status,
      b.service_type,
      b.contact_number,
      b.user_id,
      p.id as patient_id,
      b.created_at,
      b.cancel_reason,
      b.cancel_note,
      b.cancelled_at,
      b.cancelled_by,
      af.rating AS feedback_rating,
      af.comment AS feedback_comment
    FROM booking b
    LEFT JOIN patients p ON b.user_id = p.user_id
    LEFT JOIN appointment_feedback af ON af.booking_id = b.id
    ORDER BY b.date DESC, b.time_slot DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
};

// Update appointment status (doctor can mark as ongoing, completed, etc.)
const updateAppointmentStatus = (req, res) => {
  const { id, status, cancel_reason, cancel_note } = req.body;
  
  if (!id || !status) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  let sql, params;
  
  if (status === 'cancelled') {
    sql = `
      UPDATE booking 
      SET appointment_status = ?,
          cancel_reason = ?,
          cancel_note = ?,
          cancelled_by = 'doctor',
          cancelled_at = NOW()
      WHERE id = ?
    `;
    params = [status, cancel_reason || null, cancel_note || null, id];
  } else {
    sql = "UPDATE booking SET appointment_status = ? WHERE id = ?";
    params = [status, id];
  }
  
  db.query(sql, params, (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Appointment not found" });
    }
    
    res.json({ message: "Appointment status updated successfully" });
  });
};

// Get doctor dashboard stats
const getDoctorStats = (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  
  const statsQueries = [
    // Today's appointments
    `SELECT COUNT(*) as count FROM booking WHERE date = '${today}' AND request_status = 'confirmed'`,
    // Total appointments
    `SELECT COUNT(*) as count FROM booking`,
    // Pending requests
    `SELECT COUNT(*) as count FROM booking WHERE request_status = 'pending'`,
    // Completed appointments
    `SELECT COUNT(*) as count FROM booking WHERE appointment_status = 'completed'`
  ];

  Promise.all(statsQueries.map(query => {
    return new Promise((resolve, reject) => {
      db.query(query, (err, results) => {
        if (err) reject(err);
        else resolve(results[0].count);
      });
    });
  }))
  .then(([todayAppointments, totalAppointments, pendingRequests, completedAppointments]) => {
    res.json({
      todayAppointments,
      totalAppointments,
      pendingRequests,
      completedAppointments
    });
  })
  .catch(err => {
    console.error("Database error:", err);
    res.status(500).json({ error: "Database error" });
  });
};

// Get active services for doctor view
const getServices = (req, res) => {
  console.log('Doctor fetching active services...'); // Debug log
  const sql = "SELECT * FROM services WHERE status = 'active' ORDER BY name";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    console.log('Found services for doctor:', results); // Debug log
    res.json(results);
  });
};

// Get all patients for doctor view (including registered patients and walk-ins)
const getPatients = (req, res) => {
  console.log('Doctor fetching all patients...'); // Debug log
  
  // Query to get both registered patients and walk-in patients
  const query = `
    SELECT 
      p.id,
      p.user_id,
      p.name,
      p.email,
      p.phone,
      p.age,
      p.gender,
      p.address,
      p.created_at,
      'registered' as patient_type,
      (SELECT COUNT(*) FROM booking b WHERE b.user_id = p.user_id) as total_appointments,
      (SELECT MAX(date) FROM booking b WHERE b.user_id = p.user_id) as last_visit,
      (SELECT MIN(date) FROM booking b WHERE b.user_id = p.user_id AND date > CURDATE()) as next_appointment
    FROM patients p
    LEFT JOIN users u ON p.user_id = u.id
    
    UNION ALL
    
    SELECT 
      b.id,
      NULL as user_id,
      b.patient_name as name,
      NULL as email,
      b.contact_number as phone,
      NULL as age,
      NULL as gender,
      NULL as address,
      b.created_at,
      'walk_in' as patient_type,
      1 as total_appointments,
      b.date as last_visit,
      NULL as next_appointment
    FROM booking b
    WHERE b.user_id IS NULL OR b.user_id = 0
    
    ORDER BY name
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    console.log('Found patients for doctor:', results.length); // Debug log
    res.json(results);
  });
};

// Schedule a follow-up appointment (doctor-initiated)
const scheduleFollowUp = (req, res) => {
  const { appointmentId, date, time_slot, service_type } = req.body;

  if (!appointmentId || !date || !time_slot) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // Fetch original appointment to copy patient details
  const getOriginalSql = "SELECT * FROM booking WHERE id = ?";
  db.query(getOriginalSql, [appointmentId], (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Original appointment not found" });
    }

    const original = results[0];
    const userId = original.user_id || null; // supports walk-ins
    const patientName = original.patient_name;
    const contactNumber = original.contact_number;
    const followupService = service_type || original.service_type;

    // Check for conflicts on the chosen date/time
    const conflictSql = `
      SELECT * FROM booking
      WHERE date = ? AND time_slot = ?
      AND request_status != 'declined'
      AND appointment_status != 'cancelled'
    `;

    db.query(conflictSql, [date, time_slot], (confErr, confResults) => {
      if (confErr) {
        console.error("Database error:", confErr);
        return res.status(500).json({ error: "Database error" });
      }

      if (confResults.length > 0) {
        return res.status(400).json({ error: "This time slot is already booked or unavailable." });
      }

      // Insert follow-up as confirmed by doctor
      const insertSql = `
        INSERT INTO booking (
          user_id,
          patient_name,
          contact_number,
          service_type,
          date,
          time_slot,
          request_status,
          appointment_status
        ) VALUES (?, ?, ?, ?, ?, ?, 'confirmed', 'null')
      `;

      const values = [
        userId,
        patientName,
        contactNumber,
        followupService,
        date,
        time_slot
      ];

      db.query(insertSql, values, (insErr, result) => {
        if (insErr) {
          console.error("Database error:", insErr);
          return res.status(500).json({ error: "Database error" });
        }

        // Upsert slot as booked for the follow-up
        const updateSlotsQuery = `
          INSERT INTO slots (date, time_slot, status, booking_id)
          VALUES (?, ?, 'booked', ?)
          ON DUPLICATE KEY UPDATE 
            status = 'booked',
            booking_id = VALUES(booking_id)
        `;

        db.query(updateSlotsQuery, [date, time_slot, result.insertId], (slotErr) => {
          if (slotErr) {
            console.error("Error updating slots for follow-up:", slotErr);
            // We still return success for booking creation to avoid user-facing failure
          }

          return res.json({
            message: "Follow-up appointment scheduled successfully",
            appointmentId: result.insertId
          });
        });
      });
    });
  });
};

module.exports = {
  getDoctorAppointments,
  updateAppointmentStatus,
  getDoctorStats,
  getServices,
  getPatients,
  scheduleFollowUp
};

