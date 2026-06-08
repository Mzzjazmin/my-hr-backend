const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 1. SUBMIT AN EXPENSE CLAIM (For Employees)
exports.submitExpense = async (req, res) => {
  try {
    const { type, amount, date, description, receiptUrl } = req.body;

    const employee = await prisma.employee.findUnique({
      where: { userId: req.user.userId }
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee profile not found.' });
    }

    const newExpense = await prisma.expense.create({
      data: {
        employeeId: employee.id,
        type,
        amount: parseFloat(amount), // Ensure it saves as a number!
        date: new Date(date),
        description,
        receiptUrl: receiptUrl || null, // In a real app, this would be an AWS S3 image link
        status: 'PENDING_MANAGER' // Starts the workflow based on your RequestStatus enum
      }
    });

    res.status(201).json({ message: 'Expense claim submitted successfully!', expense: newExpense });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error submitting expense.' });
  }
};

// 2. UPDATE EXPENSE STATUS (For Admins/Finance)
exports.updateExpenseStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; 

    // Quick safety check against your specific schema enums
    const validStatuses = ['PENDING_MANAGER', 'PENDING_FINANCE', 'APPROVED', 'REJECTED', 'PAID'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid workflow status transition.' });
    }

    const updatedExpense = await prisma.expense.update({
      where: { id: id },
      data: { status }
    });

    res.status(200).json({ message: `Expense status updated to ${status}!`, expense: updatedExpense });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error updating expense status.' });
  }
};