const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminControllers");
const analyticsController = require("../controllers/analyticsController");
const medicalNotesController = require("../controllers/medicalNotesController");
const upload = require("../config/multer");
const authMiddleware = require("../middleware/authMiddleware");

// Require authentication and admin role for all admin routes
router.use(authMiddleware);
const requireRole = (role) => (req, res, next) => {
  if (!req.user || req.user.role !== role) {
    return res.status(403).json({ error: "Forbidden" });
  }
  next();
};
router.use(requireRole('admin'));

router.get("/schedules", adminController.getSchedules);
router.post("/add-not-available-slot", adminController.addNotAvailableSlot);
router.delete("/delete-slot/:id", adminController.deleteSlot);
router.post("/add-holiday-slot", adminController.addHolidaySlot);
router.get("/getAllAppointments", adminController.getAllAppointments);
router.put("/updateRequestStatus", adminController.updateRequestStatus);
router.put("/updateAppointmentStatus", adminController.updateAppointmentStatus);
router.post("/create-walkin", adminController.createWalkIn);
router.get("/search-patients", adminController.searchPatients);
router.get("/doctors", adminController.getDoctors);
router.post("/doctors", adminController.addDoctor);
router.put("/doctors/:id", adminController.updateDoctor);
router.delete("/doctors/:id", adminController.deleteDoctor);
router.post("/doctors/:id/credentials", adminController.createDoctorCredentials);
router.get("/patient-profile/:userId", adminController.getPatientProfile);
router.get("/patients", adminController.getAllPatients);

// Service routes
router.get("/services", adminController.getServices);
router.post("/services", upload.single('image'), adminController.addService);
router.put("/services/:id", upload.single('image'), adminController.updateService);
router.delete("/services/:id", adminController.deleteService);

// Analytics routes
router.get("/analytics/dashboard", analyticsController.getDashboardAnalytics);
router.get("/analytics/services", analyticsController.getServiceAnalytics);
router.get("/analytics/patients", analyticsController.getPatientAnalytics);

// Medical records routes for admin
router.get("/medical-record/:booking_id", medicalNotesController.getMedicalNotesByAppointment);

module.exports = router;
