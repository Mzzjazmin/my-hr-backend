require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Import Routes
const authRoutes = require('./routes/authRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const expenseRoutes = require('./routes/expenseRoutes'); // <-- 1. IMPORT EXPENSES

// Import Middleware
const { protect } = require('./middleware/authMiddleware');

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/expenses', expenseRoutes); // <-- 2. MOUNT EXPENSES

app.get('/api/dashboard', protect, (req, res) => {
  res.status(200).json({ message: 'Welcome to the highly secure HR Dashboard!' });
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});