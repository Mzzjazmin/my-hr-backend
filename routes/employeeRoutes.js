const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { protect } = require('../middleware/authMiddleware'); // The ID Checker
const { authorize } = require('../middleware/roleMiddleware'); // The VIP Checker

// Route 1: View Directory. 
// Guarded by: protect (must be logged in). Anyone logged in can view this.
router.get('/', protect, employeeController.getAllEmployees);

// Route 2: Create Employee. 
// Guarded by: protect (logged in) AND authorize (MUST be Admin or HR).
router.post('/', protect, authorize('Admin', 'HR'), employeeController.createEmployee);

module.exports = router;