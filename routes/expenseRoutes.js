const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Route 1: Submit an Expense (Employees)
router.post('/submit', protect, expenseController.submitExpense);

// Route 2: Approve/Pay an Expense (Guarded for Admin, Finance, Manager)
router.put('/:id/status', protect, authorize('Admin', 'Finance', 'Manager'), expenseController.updateExpenseStatus);

module.exports = router;