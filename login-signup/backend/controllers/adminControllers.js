const db = require("../config/db");
const bcrypt = require("bcrypt");
const nodemailer = require('nodemailer');

// Get all scheduled slots
const getSchedules = (req, res) => {
    db.query("SELECT id, title, date AS start, status FROM appointments", (err, results) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json(results);
    });
};

// Add or update "Not Available" or "Holiday" slot
const addNotAvailableSlot = (req, res) => {
    const { date, status } = req.body;
    const title = status === "holiday" ? "Holiday" : "Not Available";

    db.query(
        "INSERT INTO appointments (date, time, title, status) VALUES (?, '00:00:00', ?, ?) ON DUPLICATE KEY UPDATE title = ?, status = ?",
        [date, title, status, title, status],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.sqlMessage || "Database error" });
            res.json({ id: result.insertId, date, title, status });
        }
    );
};

// Add or update "Holiday" slot (if needed separately)
const addHolidaySlot = (req, res) => {
    const { date, status } = req.body;
    const title = "Holiday";

    db.query(
        "INSERT INTO appointments (date, time, title, status) VALUES (?, '00:00:00', ?, ?) ON DUPLICATE KEY UPDATE title = ?, status = ?",
        [date, title, status, title, status],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.sqlMessage || "Database error" });
            res.json({ id: result.insertId, date, title, status });
        }
    );
};

// Delete a slot
const deleteSlot = (req, res) => {
    const { id } = req.params;
    db.query("DELETE FROM appointments WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ message: "Slot deleted successfully" });
    });
};

// Get all appointments
const getAllAppointments = (req, res) => {
  const sql = `
    SELECT 
      b.id,
      b.patient_name,
      b.date,
      b.time_slot,
      b.request_status,
      b.appointment_status,
      b.service_type AS session,
      b.user_id,
      b.cancel_reason,
      b.cancel_note,
      b.cancelled_at,
      b.cancelled_by,
      b.decline_reason,
      b.decline_note,
      b.declined_at,
      b.declined_by,
      af.rating AS feedback_rating,
      af.comment AS feedback_comment
    FROM booking b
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

// Update appointment request status
const updateRequestStatus = (req, res) => {
  const { id, status, decline_reason, decline_note } = req.body;
  
  // Determine appointment status based on request status
  const appointmentStatus = status === 'confirmed' ? 'ongoing' : 'null';
  
  let sql, params;
  
  if (status === 'declined') {
    sql = `
      UPDATE booking 
      SET request_status = ?,
          appointment_status = ?,
          decline_reason = ?,
          decline_note = ?,
          declined_by = 'admin',
          declined_at = NOW()
      WHERE id = ?
    `;
    params = [status, appointmentStatus, decline_reason || null, decline_note || null, id];
  } else {
    sql = `
      UPDATE booking 
      SET request_status = ?,
          appointment_status = ?
      WHERE id = ?
    `;
    params = [status, appointmentStatus, id];
  }

  db.query(sql, params, (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Appointment not found" });
    }
    res.json({ message: "Status updated successfully" });
  });
};

// Update appointment status
const updateAppointmentStatus = (req, res) => {
  const { id, status, cancel_reason, cancel_note } = req.body;
  
  let sql, params;
  
  if (status === 'cancelled') {
    sql = `
      UPDATE booking 
      SET appointment_status = ?,
          cancel_reason = ?,
          cancel_note = ?,
          cancelled_by = 'admin',
          cancelled_at = NOW()
      WHERE id = ?
    `;
    params = [status, cancel_reason || null, cancel_note || null, id];
  } else {
    sql = `
      UPDATE booking 
      SET appointment_status = ?
      WHERE id = ?
    `;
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


// Get all doctors
const getDoctors = (req, res) => {
  db.query("SELECT * FROM doctors", (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
};

// Add new doctor
const addDoctor = (req, res) => {
  const { name, specialization, email, phone, schedule } = req.body;

  const sql = `
    INSERT INTO doctors (name, specialization, email, phone, schedule)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(sql, [name, specialization, email, phone, schedule], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: err.sqlMessage || "Database error" });
    }
    res.status(201).json({ id: result.insertId, ...req.body });
  });
};


// Update doctor
const updateDoctor = (req, res) => {
  const { id } = req.params;
  const { name, specialization, contact, schedule } = req.body;
  db.query(
    "UPDATE doctors SET name = ?, specialization = ?, contact = ?, schedule = ? WHERE id = ?",
    [name, specialization, contact, schedule, id],
    (err, result) => {
      if (err) return res.status(500).json({ error: "Database error" });
      if (result.affectedRows === 0) return res.status(404).json({ error: "Doctor not found" });
      res.json({ message: "Doctor updated successfully" });
    }
  );
};

// Delete doctor
const deleteDoctor = (req, res) => {
  const { id } = req.params;
  
  // First check if doctor exists
  db.query("SELECT * FROM doctors WHERE id = ?", [id], (err, doctors) => {
    if (err) {
      console.error("Error checking doctor existence:", err);
      return res.status(500).json({ error: "Database error while checking doctor" });
    }
    
    if (doctors.length === 0) {
      return res.status(404).json({ error: "Doctor not found" });
    }
    
    console.log("Found doctor to delete:", doctors[0]);
    
    // Check if doctor has any associated user account
    const doctorEmail = doctors[0].email;
    
    // Start transaction to safely delete doctor and associated user
    db.beginTransaction((transErr) => {
      if (transErr) {
        console.error("Transaction error:", transErr);
        return res.status(500).json({ error: "Transaction error" });
      }
      
      // Delete from doctors table first
      db.query("DELETE FROM doctors WHERE id = ?", [id], (deleteErr, result) => {
        if (deleteErr) {
          console.error("Error deleting doctor:", deleteErr);
          return db.rollback(() => {
            res.status(500).json({ error: "Error deleting doctor: " + deleteErr.message });
          });
        }
        
        console.log("Doctor deleted from doctors table:", result);
        
        // Also delete associated user account if exists
        db.query("DELETE FROM users WHERE email = ? AND role = 'doctor'", [doctorEmail], (userErr, userResult) => {
          if (userErr) {
            console.error("Error deleting doctor user account:", userErr);
            // Don't fail the whole operation if user deletion fails
          } else {
            console.log("Doctor user account deleted:", userResult);
          }
          
          // Commit the transaction
          db.commit((commitErr) => {
            if (commitErr) {
              console.error("Commit error:", commitErr);
              return db.rollback(() => {
                res.status(500).json({ error: "Commit error" });
              });
            }
            
            console.log("Doctor deletion completed successfully");
            res.json({ 
              message: "Doctor deleted successfully",
              doctorDeleted: result.affectedRows > 0,
              userDeleted: userResult && userResult.affectedRows > 0
            });
          });
        });
      });
    });
  });
};

// Create doctor credentials
const createDoctorCredentials = async (req, res) => {
  const { id } = req.params;
  const { email, password } = req.body;

  console.log('Creating credentials for doctor ID:', id);
  console.log('Email:', email, 'Password length:', password?.length);

  try {
    // First check if the doctor exists
    db.query("SELECT * FROM doctors WHERE id = ?", [id], async (err, results) => {
      if (err) return res.status(500).json({ error: "Database error" });
      if (results.length === 0) return res.status(404).json({ error: "Doctor not found" });

      // Enforce Gmail-only for doctor credentials
      const isGmail = /@gmail\.com$/i.test(email);
      console.log('Gmail check:', email, 'isGmail:', isGmail);
      if (!isGmail) {
        console.log('Rejecting non-Gmail:', email);
        return res.status(400).json({ error: "Only Gmail addresses are allowed for doctor accounts" });
      }

      // Check if user account already exists
      db.query("SELECT * FROM users WHERE email = ?", [email], async (err, users) => {
        if (err) return res.status(500).json({ error: "Database error" });
        if (users.length > 0) {
          console.log('Email already exists:', email, 'Current role:', users[0].role);
          if (users[0].role === 'doctor') {
            return res.status(400).json({ error: "Doctor account already exists for this email" });
          } else {
            return res.status(400).json({ error: `Email already registered as ${users[0].role}. Use a different email for the doctor account.` });
          }
        }

        // Create user account with doctor role
        const hashedPassword = await bcrypt.hash(password, 10);
        // Mark admin-created doctor as verified
        const sql = "INSERT INTO users (name, email, password, role, doctor_id, email_verified) VALUES (?, ?, ?, 'doctor', ?, 1)";

        db.query(sql, [results[0].name, email, hashedPassword, id], (err, result) => {
          if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Error creating doctor account" });
          }
          
          // Send welcome email to the doctor
          sendDoctorWelcomeEmail(email, password, results[0].name)
            .then(() => {
              res.status(201).json({ message: "Doctor account created successfully. Welcome email sent." });
            })
            .catch((emailErr) => {
              console.error("Email error:", emailErr);
              res.status(201).json({ message: "Doctor account created successfully. (Email notification failed)" });
            });
        });
      });
    });
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get all services
const getServices = (req, res) => {
  const sql = "SELECT * FROM services ORDER BY name";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
};

// Search patients (registered and prior walk-ins) by name/phone/email
const searchPatients = (req, res) => {
  const { search_term } = req.query;
  const term = (search_term || "").trim();
  if (term.length < 2) {
    return res.status(400).json({ error: "Search term must be at least 2 characters" });
  }

  const like = `%${term}%`;

  const query = `
    SELECT 
      p.id,
      p.user_id,
      p.name,
      p.email,
      p.phone,
      'registered' AS patient_type,
      (SELECT COUNT(*) FROM booking b WHERE b.user_id = p.user_id) AS total_appointments,
      (SELECT MAX(date) FROM booking b WHERE b.user_id = p.user_id) AS last_visit
    FROM patients p
    WHERE p.name LIKE ? OR p.phone LIKE ? OR p.email LIKE ?

    UNION ALL

    SELECT 
      NULL AS id,
      0    AS user_id,
      b.patient_name AS name,
      NULL AS email,
      b.contact_number AS phone,
      'walk_in' AS patient_type,
      COUNT(*) AS total_appointments,
      MAX(b.date) AS last_visit
    FROM booking b
    WHERE (b.user_id IS NULL OR b.user_id = 0)
      AND (b.patient_name LIKE ? OR b.contact_number LIKE ?)
    GROUP BY b.patient_name, b.contact_number
    ORDER BY last_visit DESC
    LIMIT 25
  `;

  db.query(query, [like, like, like, like, like], (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
};

// Add new service
const addService = (req, res) => {
  const { name, description, price, duration } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : null;
  const status = 'active'; // Explicitly define status
  
  const sql = `
    INSERT INTO services (name, description, price, duration, image, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [name, description, price, duration, image, status], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: err.sqlMessage || "Database error" });
    }
    res.status(201).json({ 
      id: result.insertId,
      name,
      description,
      price,
      duration,
      image,
      status
    });
  });
};

// Update service
const updateService = (req, res) => {
  const { id } = req.params;
  const { name, description, price, duration, status } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;

  const sql = `
    UPDATE services 
    SET name = ?, description = ?, price = ?, duration = ?, status = ?, image = ?
    WHERE id = ?
  `;

  db.query(sql, [name, description, price, duration, status, image, id], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Service not found" });
    }
    res.json({ message: "Service updated successfully" });
  });
};

// Delete service
const deleteService = (req, res) => {
  const { id } = req.params;
  
  const sql = "DELETE FROM services WHERE id = ?";
  
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Service not found" });
    }
    res.json({ message: "Service deleted successfully" });
  });
};

// Create walk-in appointment
const createWalkIn = (req, res) => {
  const { patient_name, contact_number, service_type, date, time_slot, existing_user_id } = req.body;

  // Input validation
  if (!patient_name || !contact_number || !service_type || !date || !time_slot) {
    return res.status(400).json({ error: "Please fill in all the fields." });
  }

  // Validate contact number format
  const phoneRegex = /^[0-9]{11}$/;  // Assumes 11-digit phone number
  if (!phoneRegex.test(contact_number)) {
    return res.status(400).json({ error: "Invalid contact number format. Please enter 11 digits." });
  }

  // Check if the time slot is available
  const checkQuery = `
    SELECT * FROM booking 
    WHERE date = ? AND time_slot = ?
    AND request_status != 'declined'
  `;

  db.query(checkQuery, [date, time_slot], (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }

    // If a booking already exists with the requested time, respond with an error
    if (results.length > 0) {
      return res.status(400).json({ error: "This time slot is already booked or unavailable." });
    }

    // Start a transaction to ensure data consistency
    db.beginTransaction(err => {
      if (err) {
        console.error("Transaction error:", err);
        return res.status(500).json({ error: "Database error" });
      }

      // Insert the new appointment into the booking table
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
        VALUES (?, ?, ?, ?, ?, ?, 'confirmed', 'ongoing')
      `;
      
      const userIdForBooking = Number(existing_user_id) > 0 ? Number(existing_user_id) : 0;

      db.query(insertQuery, [userIdForBooking, patient_name, contact_number, service_type, date, time_slot], (err, result) => {
        if (err) {
          return db.rollback(() => {
            console.error("Error booking appointment:", err);
            res.status(500).json({ error: "Error booking appointment" });
          });
        }
        
        // Update or insert into the slots table
        const updateSlotsQuery = `
          INSERT INTO slots (date, time_slot, status, booking_id)
          VALUES (?, ?, 'booked', ?)
          ON DUPLICATE KEY UPDATE 
            status = 'booked', 
            booking_id = ?
        `;
        
        db.query(updateSlotsQuery, [date, time_slot, result.insertId, result.insertId], (err) => {
          if (err) {
            return db.rollback(() => {
              console.error("Error updating slots:", err);
              res.status(500).json({ error: "Error updating slot status" });
            });
          }

          // Commit the transaction
          db.commit(err => {
            if (err) {
              return db.rollback(() => {
                console.error("Error committing transaction:", err);
                res.status(500).json({ error: "Error finalizing booking" });
              });
            }
            res.json({ 
              message: "Walk-in appointment created successfully!",
              booking_id: result.insertId
            });
          });
        });
      });
    });
  });
};

// Get patient profile by user ID
const getPatientProfile = (req, res) => {
    const { userId } = req.params;

    const query = `
        SELECT 
            p.*,
            (SELECT COUNT(*) FROM booking b WHERE b.user_id = p.user_id) as total_visits,
            (SELECT MAX(date) FROM booking b WHERE b.user_id = p.user_id) as last_visit
        FROM patients p
        WHERE p.user_id = ?
    `;

    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: "Patient profile not found" });
        }

        res.json(results[0]);
    });
};

// Get all patients
const getAllPatients = (req, res) => {
    const query = `
        SELECT 
            p.*,
            u.email,
            (SELECT COUNT(*) FROM booking b WHERE b.user_id = p.user_id) as total_visits,
            (SELECT MAX(date) FROM booking b WHERE b.user_id = p.user_id) as last_visit
        FROM patients p
        JOIN users u ON p.user_id = u.id
        ORDER BY p.name
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(results);
    });
};

function sendDoctorWelcomeEmail(toEmail, password, doctorName) {
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const loginLink = `${baseUrl}/login`;

    const transporter = nodemailer.createTransporter({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        auth: {
            user: process.env.SMTP_USER || '',
            pass: process.env.SMTP_PASS || ''
        }
    });

    const mailOptions = {
        from: process.env.MAIL_FROM || process.env.SMTP_USER || 'no-reply@example.com',
        to: toEmail,
        subject: 'Welcome! Your Doctor Account Has Been Created',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                    <h2 style="color: #333; text-align: center; margin-bottom: 30px;">Welcome to Our Medical System!</h2>
                    
                    <p style="color: #666; font-size: 16px; line-height: 1.5; margin-bottom: 20px;">
                        Dear Dr. ${doctorName},
                    </p>
                    
                    <p style="color: #666; font-size: 16px; line-height: 1.5; margin-bottom: 30px;">
                        Your doctor account has been successfully created by our administrator. You can now access the system using the credentials below:
                    </p>
                    
                    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 30px 0;">
                        <p style="margin: 0; color: #333;"><strong>Email:</strong> ${toEmail}</p>
                        <p style="margin: 10px 0 0 0; color: #333;"><strong>Password:</strong> ${password}</p>
                    </div>
                    
                    <div style="text-align: center; margin: 40px 0;">
                        <a href="${loginLink}" style="display: inline-block; background-color: #10B981; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
                            Login to Dashboard
                        </a>
                    </div>
                    
                    <p style="color: #888; font-size: 14px; margin-top: 30px;">
                        For security reasons, we recommend changing your password after your first login.
                    </p>
                    
                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    
                    <p style="color: #888; font-size: 12px; text-align: center;">
                        If you have any questions, please contact the administrator.
                    </p>
                </div>
            </div>
        `
    };

    return transporter.sendMail(mailOptions);
}

module.exports = { 
  getSchedules, 
  addNotAvailableSlot, 
  deleteSlot, 
  addHolidaySlot,
  getAllAppointments,
  updateRequestStatus,
  updateAppointmentStatus,
  getDoctors,
  addDoctor,
  updateDoctor,
  deleteDoctor,
  createDoctorCredentials,
  getServices,
  addService,
  updateService,
  deleteService,
  searchPatients,
  createWalkIn,
  getPatientProfile,
  getAllPatients
};
