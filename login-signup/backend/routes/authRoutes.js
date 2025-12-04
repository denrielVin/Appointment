const express = require('express');
const authController = require('../controllers/authController'); // Ensure this path is correct
const router = express.Router();

router.post('/signup', authController.signup);
router.post("/login", authController.login);
router.post("/verify-email", authController.verifyEmail);

module.exports = router; // ✅ This should be at the bottom
