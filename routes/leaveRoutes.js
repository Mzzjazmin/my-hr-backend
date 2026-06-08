const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');

// Bring in both of your bouncers
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Route 1: Submit Leave. 
// Guarded by: protect (Must be logged in). Any employee can do this.
router.post('/submit', protect, leaveController.submitLeave);

// Route 2: Approve/Reject Leave. 
// Guarded by: protect AND authorize (Must be Admin, HR, or Manager!)
router.put('/:id/status', protect, authorize('Admin', 'HR', 'Manager'), leaveController.updateLeaveStatus);

module.exports = router;