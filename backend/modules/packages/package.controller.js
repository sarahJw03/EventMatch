const packageService = require('./package.service');

// Validate UUID format
function isValidUUID(value) {
    return typeof value === 'string' &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

// Validate package data
function validatePackageData(data, isUpdate = false) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Invalid request body';
    }

    const allowedFields = [
        'package_name',
        'description',
        'price',
        'currency',
        'is_active'
    ];

    for (const field of Object.keys(data)) {
        if (!allowedFields.includes(field)) {
            return `Field '${field}' is not allowed`;
        }
    }

    if (isUpdate && Object.keys(data).length === 0) {
        return 'No fields provided for update';
    }

    // Validate package name
    if (!isUpdate || data.package_name !== undefined) {
        if (
            typeof data.package_name !== 'string' ||
            data.package_name.trim().length === 0 ||
            data.package_name.trim().length > 150
        ) {
            return 'Package name must contain between 1 and 150 characters';
        }
    }

    // Validate description
    if (
        data.description !== undefined &&
        data.description !== null &&
        typeof data.description !== 'string'
    ) {
        return 'Description must be a string';
    }

    // Validate price
    if (!isUpdate || data.price !== undefined) {
        if (
            typeof data.price !== 'number' ||
            !Number.isFinite(data.price) ||
            data.price < 0
        ) {
            return 'Price must be a non-negative number';
        }
    }

    // Validate currency
    if (data.currency !== undefined) {
        if (
            typeof data.currency !== 'string' ||
            !['ILS', 'USD', 'JOD', 'EUR'].includes(data.currency)
        ) {
            return 'Invalid currency';
        }
    }

    // Validate package status
    if (data.is_active !== undefined) {
        if (!isUpdate) {
            return 'Package status cannot be set during creation';
        }

        if (typeof data.is_active !== 'boolean') {
            return 'is_active must be a boolean';
        }
    }

    return null;
}

// Handle service errors
function handleError(res, error) {
    if (error.statusCode) {
        return res.status(error.statusCode).json({
            message: error.message
        });
    }

    console.error('Package error:', error.message);

    return res.status(500).json({
        message: 'Internal server error'
    });
}

// Create a new package
async function createPackage(req, res) {
    try {
        const validationError = validatePackageData(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const newPackage = await packageService.createPackage(
            req.user.user_id,
            req.body
        );

        return res.status(201).json({
            message: 'Package created successfully',
            package: newPackage
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// Get packages belonging to the authenticated owner
async function getMyPackages(req, res) {
    try {
        const packages = await packageService.getMyPackages(
            req.user.user_id
        );

        return res.status(200).json({
            count: packages.length,
            packages
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// Update a package
async function updatePackage(req, res) {
    try {
        const { packageId } = req.params;

        if (!isValidUUID(packageId)) {
            return res.status(400).json({
                message: 'Invalid package ID'
            });
        }

        const validationError = validatePackageData(req.body, true);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const updatedPackage = await packageService.updatePackage(
            req.user.user_id,
            packageId,
            req.body
        );

        return res.status(200).json({
            message: 'Package updated successfully',
            package: updatedPackage
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// Deactivate a package
async function deletePackage(req, res) {
    try {
        const { packageId } = req.params;

        if (!isValidUUID(packageId)) {
            return res.status(400).json({
                message: 'Invalid package ID'
            });
        }

        const deletedPackage = await packageService.deletePackage(
            req.user.user_id,
            packageId
        );

        return res.status(200).json({
            message: 'Package deactivated successfully',
            package: deletedPackage
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// Get public packages belonging to a business
async function getPublicPackages(req, res) {
    try {
        const { businessId } = req.params;

        if (!isValidUUID(businessId)) {
            return res.status(400).json({
                message: 'Invalid business ID'
            });
        }

        const packages = await packageService.getPublicPackages(
            businessId
        );

        return res.status(200).json({
            count: packages.length,
            packages
        });
    } catch (error) {
        return handleError(res, error);
    }
}

module.exports = {
    createPackage,
    getMyPackages,
    updatePackage,
    deletePackage,
    getPublicPackages
};