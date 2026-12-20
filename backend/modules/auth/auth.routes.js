const express = require('express');
const authController = require('./auth.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');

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

// Test business owner authorization
router.get(
    '/business-only',
    authenticate,
    authorize('business_owner'),
    (req, res) => {
        return res.status(200).json({
            message: 'Business owner access granted',
            user: req.user
        });
    }
);

// Test administrator authorization
router.get(
    '/admin-only',
    authenticate,
    authorize('admin'),
    (req, res) => {
        return res.status(200).json({
            message: 'Administrator access granted',
            user: req.user
        });
    }
);

module.exports = router;
