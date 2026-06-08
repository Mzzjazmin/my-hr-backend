const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');

// Route: POST /api/attendance/clock-in
// Guarded by: protect (You must be logged in to clock in!)
router.post('/clock-in', protect, attendanceController.clockIn);

// Route: POST /api/attendance/clock-out
// Guarded by: protect 
router.post('/clock-out', protect, attendanceController.clockOut);

module.exports = router;