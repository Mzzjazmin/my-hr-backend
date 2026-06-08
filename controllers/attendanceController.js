const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Helper function to get today's date normalized to midnight (for our unique database constraint)
const getTodayDate = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

// 1. CLOCK IN
exports.clockIn = async (req, res) => {
  try {
    const { gpsLocation } = req.body;
    
    // Step A: Find the Employee ID connected to the logged-in User ID
    const employee = await prisma.employee.findUnique({
      where: { userId: req.user.userId }
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee profile not found for this user.' });
    }

    const today = getTodayDate();
    const now = new Date();

    // Step B: Check if they already clocked in today
    const existingRecord = await prisma.attendance.findUnique({
      where: {
        employeeId_date: { employeeId: employee.id, date: today }
      }
    });

    if (existingRecord) {
      return res.status(400).json({ error: 'You have already clocked in today!' });
    }

    // Step C: Create the clock-in record
    const newAttendance = await prisma.attendance.create({
      data: {
        employeeId: employee.id,
        date: today,
        clockIn: now,
        gpsLocation: gpsLocation || null,
        status: 'Present' // In the future, we can add logic to check if this is past 9:00 AM and mark as 'Late'
      }
    });

    res.status(201).json({ message: 'Clock-in successful!', record: newAttendance });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during clock-in.' });
  }
};

// 2. CLOCK OUT
exports.clockOut = async (req, res) => {
  try {
    const employee = await prisma.employee.findUnique({
      where: { userId: req.user.userId }
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee profile not found.' });
    }

    const today = getTodayDate();
    const now = new Date();

    // Step A: Find today's record
    const record = await prisma.attendance.findUnique({
      where: {
        employeeId_date: { employeeId: employee.id, date: today }
      }
    });

    if (!record) {
      return res.status(400).json({ error: 'No clock-in record found for today.' });
    }

    if (record.clockOut) {
      return res.status(400).json({ error: 'You have already clocked out today!' });
    }

    // Step B: Calculate hours worked
    const clockInTime = new Date(record.clockIn);
    // Convert milliseconds to hours
    const hoursWorked = (now.getTime() - clockInTime.getTime()) / (1000 * 60 * 60);

    // Step C: Update the record with clockOut time and hours worked
    const updatedRecord = await prisma.attendance.update({
      where: { id: record.id },
      data: {
        clockOut: now,
        // Math.round to 2 decimal places (e.g., 8.54 hours)
        hoursWorked: Math.round(hoursWorked * 100) / 100 
      }
    });

    res.status(200).json({ 
      message: 'Clock-out successful!', 
      hoursWorked: updatedRecord.hoursWorked,
      record: updatedRecord 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during clock-out.' });
  }
};