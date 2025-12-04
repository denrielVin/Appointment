const express = require('express');
const router = express.Router();
const { getDoctorAppointments, updateAppointmentStatus, getDoctorStats, getServices, getPatients, scheduleFollowUp } = require('../controllers/doctorControllers');
const medicalNotesController = require('../controllers/medicalNotesController');
const authMiddleware = require('../middleware/authMiddleware');

// Get all appointments for doctor
router.get('/appointments', authMiddleware, getDoctorAppointments);

// Update appointment status
router.put('/updateAppointmentStatus', authMiddleware, updateAppointmentStatus);

// Get doctor dashboard stats
router.get('/stats', authMiddleware, getDoctorStats);

// Get services for doctor view
router.get('/services', authMiddleware, getServices);

// Get patients for doctor view
router.get('/patients', authMiddleware, getPatients);

// Schedule a follow-up appointment
router.post('/scheduleFollowUp', authMiddleware, scheduleFollowUp);

// Medical notes routes
router.post('/medical-notes', authMiddleware, medicalNotesController.addMedicalNotes);
router.get('/medical-notes/:booking_id', authMiddleware, medicalNotesController.getMedicalNotesByAppointment);
router.get('/patient-history/:patient_id', authMiddleware, medicalNotesController.getPatientMedicalHistory);

// PDF download routes for doctors (aliases to existing endpoints)
router.get('/medical-record/:booking_id', authMiddleware, medicalNotesController.getMedicalNotesByAppointment);
router.get('/patient-medical-history/:patient_id', authMiddleware, medicalNotesController.getPatientMedicalHistory);

module.exports = router;