const express = require("express");
const router = express.Router();
const userController = require("../controllers/userControllers"); // Make sure this file exists!
const medicalNotesController = require("../controllers/medicalNotesController");
const authMiddleware = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");

// Configure multer for profile picture uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../public/uploads/'));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: function (req, file, cb) {
        // Accept only image files
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

// Apply auth middleware to all routes
router.use(authMiddleware);

// Public routes
router.get("/available-slots", userController.getAvailableSlots);
router.get("/holiday-slots", userController.getHolidaySlots);
router.get("/booked-slots", userController.getBookedSlots);
router.get("/services", userController.getServices);
router.get("/schedules", userController.getSchedules);

// Protected routes - require authentication
router.post("/book-appointment", userController.bookAppointment);
router.post("/reschedule-appointment", userController.rescheduleAppointment);
router.post("/cancel-appointment", userController.cancelAppointment);
router.post("/waitlist", userController.joinWaitlist);
router.post("/feedback", userController.submitFeedback);
router.get("/patient-appointments", userController.getPatientAppointments);
router.get("/patient-profile", userController.getPatientProfile);
router.post("/update-profile", userController.updatePatientProfile);
router.post("/upload-profile-picture", upload.single('profile_picture'), userController.uploadProfilePicture);

// Medical history routes for patients
router.get("/my-medical-history", medicalNotesController.getMyMedicalHistory);

module.exports = router;
