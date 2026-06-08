const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 1. SUBMIT A LEAVE REQUEST
exports.submitLeave = async (req, res) => {
  try {
    const { type, startDate, endDate, reason } = req.body;
    
    const employee = await prisma.employee.findUnique({
      where: { userId: req.user.userId }
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee profile not found.' });
    }

    // Calculate days automatically
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = Math.abs(end.getTime() - start.getTime());
    const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) + 1;

    // Notice we use leaveRequest here to match your schema exactly
    const newLeave = await prisma.leaveRequest.create({
      data: {
        employeeId: employee.id,
        type,
        startDate: start,
        endDate: end,
        days: days,
        reason,
        status: 'PENDING_MANAGER' // Matches your RequestStatus enum!
      }
    });

    res.status(201).json({ message: 'Leave request submitted successfully!', leave: newLeave });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error submitting leave request.' });
  }
};

// 2. UPDATE LEAVE STATUS
exports.updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params; 
    const { status } = req.body; // e.g., 'APPROVED' or 'REJECTED'

    // Checking against your precise RequestStatus enum values
    if (!['APPROVED', 'REJECTED', 'PENDING_HR'].includes(status)) {
      return res.status(400).json({ error: 'Invalid workflow status transition.' });
    }

    const updatedLeave = await prisma.leaveRequest.update({
      where: { id: id },
      data: { status }
    });

    res.status(200).json({ message: `Leave request status updated to ${status}!`, leave: updatedLeave });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error updating leave status.' });
  }
};