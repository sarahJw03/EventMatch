const express = require('express');
const packageController = require('./package.controller');

const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');

const router = express.Router();

// Create a new package
router.post(
    '/',
    authenticate,
    authorize('business_owner'),
    packageController.createPackage
);

// Get the authenticated owner's packages
router.get(
    '/me',
    authenticate,
    authorize('business_owner'),
    packageController.getMyPackages
);

// Update a package
router.patch(
    '/:packageId',
    authenticate,
    authorize('business_owner'),
    packageController.updatePackage
);

// Deactivate a package
router.delete(
    '/:packageId',
    authenticate,
    authorize('business_owner'),
    packageController.deletePackage
);

// Get public packages for a specific business
router.get(
    '/business/:businessId',
    packageController.getPublicPackages
);

module.exports = router;