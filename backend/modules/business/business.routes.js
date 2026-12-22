
const express = require('express');

const businessController = require('./business.controller');

const { authenticate } = require('../../middleware/auth.middleware');

const { authorize } = require('../../middleware/authorization.middleware');

const router = express.Router();

// Create a business profile
router.post(
    '/',
    authenticate,
    authorize('business_owner'),
    businessController.createBusiness
);

// Get the authenticated owner's business profile
router.get(
    '/me',
    authenticate,
    authorize('business_owner'),
    businessController.getMyBusiness
);

// Update the authenticated owner's business profile
router.patch(
    '/me',
    authenticate,
    authorize('business_owner'),
    businessController.updateBusiness
);

// Get all public businesses
router.get(
    '/',
    businessController.getAllBusinesses
);

// Get a specific public business by ID
router.get(
    '/:id',
    businessController.getBusinessById
);

module.exports = router;
