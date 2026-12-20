
const express = require('express');
const authController = require('./auth.controller');
const { authenticate } = require('../../middleware/auth.middleware');

const router = express.Router();

// Register a new business owner
router.post('/register', authController.register);

// Login an existing user
router.post('/login', authController.login);

// Get the currently authenticated user
router.get('/me', authenticate, (req, res) => {
    return res.status(200).json({
        message: 'Authenticated successfully',
        user: req.user
    });
});

module.exports = router;
