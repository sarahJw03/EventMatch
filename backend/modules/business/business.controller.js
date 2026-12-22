
const businessService = require('./business.service');

// Allowed text fields and their maximum lengths
const textFields = {
    business_name: 150,
    description: null,
    phone: 30,
    whatsapp_number: 30,
    instagram_url: 500,
    facebook_url: 500,
    address: 255
};

// Validate business profile data
function validateBusinessData(data, isCreate = false) {

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Invalid request body';
    }

    const allowedFields = [
        ...Object.keys(textFields),
        'latitude',
        'longitude'
    ];

    // Reject unauthorized or unknown fields
    for (const field of Object.keys(data)) {
        if (!allowedFields.includes(field)) {
            return `Field '${field}' is not allowed`;
        }
    }

    // Business name is required when creating a profile
    if (isCreate || data.business_name !== undefined) {

        if (
            typeof data.business_name !== 'string' ||
            !data.business_name.trim()
        ) {
            return 'Business name is required';
        }
    }

    // Validate text fields
    for (const [field, maxLength] of Object.entries(textFields)) {

        const value = data[field];

        if (value === undefined || value === null) {
            continue;
        }

        if (typeof value !== 'string') {
            return `${field} must be a string`;
        }

        if (maxLength !== null && value.trim().length > maxLength) {
            return `${field} exceeds maximum length`;
        }

        if (maxLength !== null && value.length > maxLength) {
            return `${field} exceeds maximum length`;
        }
    }

    // Validate social media URLs
    for (const field of ['instagram_url', 'facebook_url']) {

        const value = data[field];

        if (value !== undefined && value !== null) {

            try {
                const url = new URL(value);

                if (!['http:', 'https:'].includes(url.protocol)) {
                    return `Invalid ${field}`;
                }

            } catch {
                return `Invalid ${field}`;
            }
        }
    }

    // Validate latitude
    if (data.latitude !== undefined && data.latitude !== null) {

        if (
            typeof data.latitude !== 'number' ||
            !Number.isFinite(data.latitude) ||
            data.latitude < -90 ||
            data.latitude > 90
        ) {
            return 'Latitude must be between -90 and 90';
        }
    }

    // Validate longitude
    if (data.longitude !== undefined && data.longitude !== null) {

        if (
            typeof data.longitude !== 'number' ||
            !Number.isFinite(data.longitude) ||
            data.longitude < -180 ||
            data.longitude > 180
        ) {
            return 'Longitude must be between -180 and 180';
        }
    }

    return null;
}

// Handle service errors
function handleError(res, error) {

    if ([400, 404, 409].includes(error.statusCode)) {
        return res.status(error.statusCode).json({
            message: error.message
        });
    }

    console.error('Business module error:', error.message);

    return res.status(500).json({
        message: 'Internal server error'
    });
}

// Create a new business profile
async function createBusiness(req, res) {

    try {

        const validationError = validateBusinessData(req.body, true);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const business = await businessService.createBusiness(
            req.user.user_id,
            req.body
        );

        return res.status(201).json({
            message: 'Business profile created successfully',
            business
        });

    } catch (error) {
        return handleError(res, error);
    }
}

// Get the authenticated owner's business profile
async function getMyBusiness(req, res) {

    try {

        const business = await businessService.getMyBusiness(
            req.user.user_id
        );

        return res.status(200).json({
            business
        });

    } catch (error) {
        return handleError(res, error);
    }
}

// Update the authenticated owner's business profile
async function updateBusiness(req, res) {

    try {

        const validationError = validateBusinessData(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        if (Object.keys(req.body).length === 0) {
            return res.status(400).json({
                message: 'No fields provided for update'
            });
        }

        const business = await businessService.updateBusiness(
            req.user.user_id,
            req.body
        );

        return res.status(200).json({
            message: 'Business profile updated successfully',
            business
        });

    } catch (error) {
        return handleError(res, error);
    }
}

// Get all public businesses
async function getAllBusinesses(req, res) {

    try {

        const businesses = await businessService.getAllBusinesses();

        return res.status(200).json({
            count: businesses.length,
            businesses
        });

    } catch (error) {
        return handleError(res, error);
    }
}

// Get a specific public business by ID
async function getBusinessById(req, res) {

    try {

        const { id } = req.params;

        // Validate UUID format
        const uuidPattern =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidPattern.test(id)) {
            return res.status(400).json({
                message: 'Invalid business ID'
            });
        }

        const business = await businessService.getBusinessById(id);

        return res.status(200).json({
            business
        });

    } catch (error) {
        return handleError(res, error);
    }
}

module.exports = {
    createBusiness,
    getMyBusiness,
    updateBusiness,
    getAllBusinesses,
    getBusinessById
};
