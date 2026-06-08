const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// This creates the POST /api/auth/login endpoint
router.post('/login', authController.login);

module.exports = router;
