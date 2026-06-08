const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs'); // We need this to scramble passwords for new users
const prisma = new PrismaClient();

// 1. GET ALL EMPLOYEES (The Staff Directory)
exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await prisma.employee.findMany({
      include: {
        user: { select: { email: true, status: true, role: { select: { name: true } } } }
      }
    });
    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching employees' });
  }
};

// 2. CREATE A NEW EMPLOYEE (Admin/HR Only)
exports.createEmployee = async (req, res) => {
  try {
    const { email, password, roleName, employeeNumber, firstName, lastName, gender, dob, department, unit, position, gradeLevel, hireDate } = req.body;

    // First, find the Role ID based on the name provided (e.g., "Employee", "Manager")
    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) return res.status(400).json({ error: 'Invalid role specified' });

    // Scramble the password for security
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create BOTH the User account and the Employee profile at the same time
    const newUser = await prisma.user.create({
      data: {
        email: email,
        passwordHash: hashedPassword,
        roleId: role.id,
        employeeProfile: {
          create: {
            employeeNumber, firstName, lastName, gender,
            dob: new Date(dob), // Convert string to Date
            department, unit, position, gradeLevel,
            hireDate: new Date(hireDate)
          }
        }
      },
      include: { employeeProfile: true }
    });

    res.status(201).json({ message: 'Employee created successfully!', employee: newUser.employeeProfile });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create employee. Email or Employee Number might already exist.' });
  }
};