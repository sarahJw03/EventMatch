const express = require('express');
const authController = require('./auth.controller');

const router = express.Router();

// Register a new business owner
router.post('/register', authController.register);

// Login an existing user
router.post('/login', authController.login);

module.exports = router;