const express = require('express');
const controller = require('./serviceArea.controller');

const {
    authenticate
} = require('../../middleware/auth.middleware');

const {
    authorize
} = require('../../middleware/authorization.middleware');

const router = express.Router();

// Public route
router.get(
    '/business/:id',
    controller.getPublicServiceAreas
);

// Create a service area
router.post(
    '/',
    authenticate,
    authorize('business_owner'),
    controller.createServiceArea
);

// Get owned service areas
router.get(
    '/me',
    authenticate,
    authorize('business_owner'),
    controller.getMyServiceAreas
);

// Update an owned service area
router.patch(
    '/:id',
    authenticate,
    authorize('business_owner'),
    controller.updateServiceArea
);

// Delete an owned service area
router.delete(
    '/:id',
    authenticate,
    authorize('business_owner'),
    controller.deleteServiceArea
);

module.exports = router;