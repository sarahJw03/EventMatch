const service = require('./serviceArea.service');

// Validate UUID format
function isValidUUID(value) {
    return typeof value === 'string' &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
            .test(value);
}

// Create a validation error
function validationError(message) {
    const error = new Error(message);
    error.status = 400;
    throw error;
}

// Validate request data
function validateData(body, isUpdate = false) {
    const allowedFields = [
        'area_name',
        'latitude',
        'longitude',
        'radius_km'
    ];

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        validationError('Invalid request body');
    }

    const keys = Object.keys(body);

    if (keys.some(key => !allowedFields.includes(key))) {
        validationError('Invalid or unauthorized field');
    }

    if (isUpdate && keys.length === 0) {
        validationError('No fields provided for update');
    }

    const data = {};

    if (!isUpdate || keys.includes('area_name')) {
        if (
            typeof body.area_name !== 'string' ||
            body.area_name.trim().length === 0 ||
            body.area_name.trim().length > 100
        ) {
            validationError('Invalid area name');
        }

        data.area_name = body.area_name.trim();
    }

    if (!isUpdate || keys.includes('latitude')) {
        if (
            typeof body.latitude !== 'number' ||
            !Number.isFinite(body.latitude) ||
            body.latitude < -90 ||
            body.latitude > 90
        ) {
            validationError('Invalid latitude');
        }

        data.latitude = body.latitude;
    }

    if (!isUpdate || keys.includes('longitude')) {
        if (
            typeof body.longitude !== 'number' ||
            !Number.isFinite(body.longitude) ||
            body.longitude < -180 ||
            body.longitude > 180
        ) {
            validationError('Invalid longitude');
        }

        data.longitude = body.longitude;
    }

    if (!isUpdate || keys.includes('radius_km')) {
        if (
            typeof body.radius_km !== 'number' ||
            !Number.isFinite(body.radius_km) ||
            body.radius_km <= 0 ||
            body.radius_km > 500
        ) {
            validationError(
                'Radius must be greater than 0 and at most 500 km'
            );
        }

        data.radius_km = body.radius_km;
    }

    return data;
}

// Handle application and database errors
function handleError(res, error) {
    if (error.status) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    if (['23514', '22001', '22003'].includes(error.code)) {
        return res.status(400).json({
            message: 'Invalid service area data'
        });
    }

    console.error('Service area error:', error.message);

    return res.status(500).json({
        message: 'Internal server error'
    });
}

// POST /api/service-areas
async function createServiceArea(req, res) {
    try {
        const data = validateData(req.body);

        const area = await service.createServiceArea(
            req.user.user_id,
            data
        );

        return res.status(201).json({
            message: 'Service area created successfully',
            service_area: area
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// GET /api/service-areas/me
async function getMyServiceAreas(req, res) {
    try {
        const areas = await service.getMyServiceAreas(
            req.user.user_id
        );

        return res.status(200).json({
            count: areas.length,
            service_areas: areas
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// PATCH /api/service-areas/:id
async function updateServiceArea(req, res) {
    try {
        if (!isValidUUID(req.params.id)) {
            validationError('Invalid service area ID');
        }

        const data = validateData(req.body, true);

        const area = await service.updateServiceArea(
            req.user.user_id,
            req.params.id,
            data
        );

        return res.status(200).json({
            message: 'Service area updated successfully',
            service_area: area
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// DELETE /api/service-areas/:id
async function deleteServiceArea(req, res) {
    try {
        if (!isValidUUID(req.params.id)) {
            validationError('Invalid service area ID');
        }

        await service.deleteServiceArea(
            req.user.user_id,
            req.params.id
        );

        return res.status(200).json({
            message: 'Service area deleted successfully'
        });
    } catch (error) {
        return handleError(res, error);
    }
}

// GET /api/service-areas/business/:id
async function getPublicServiceAreas(req, res) {
    try {
        if (!isValidUUID(req.params.id)) {
            validationError('Invalid business ID');
        }

        const areas = await service.getPublicServiceAreas(
            req.params.id
        );

        return res.status(200).json({
            count: areas.length,
            service_areas: areas
        });
    } catch (error) {
        return handleError(res, error);
    }
}

module.exports = {
    createServiceArea,
    getMyServiceAreas,
    updateServiceArea,
    deleteServiceArea,
    getPublicServiceAreas
};