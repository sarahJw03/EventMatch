const pool = require('../../db');
const { randomUUID } = require('crypto');

// Create an application error
function createError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// Find the business owned by the current user
async function getOwnedBusiness(userId) {
    const result = await pool.query(
        `SELECT business_id, status
         FROM businesses
         WHERE owner_id = $1`,
        [userId]
    );

    if (result.rows.length === 0) {
        throw createError('Business profile not found', 404);
    }

    const business = result.rows[0];

    if (business.status !== 'active') {
        throw createError('Business is suspended', 403);
    }

    return business;
}

// Create a service area
async function createServiceArea(userId, data) {
    const business = await getOwnedBusiness(userId);

    const result = await pool.query(
        `INSERT INTO service_areas (
            area_id,
            business_id,
            area_name,
            latitude,
            longitude,
            radius_km
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [
            randomUUID(),
            business.business_id,
            data.area_name,
            data.latitude,
            data.longitude,
            data.radius_km
        ]
    );

    return result.rows[0];
}

// Get service areas owned by the current user
async function getMyServiceAreas(userId) {
    const business = await getOwnedBusiness(userId);

    const result = await pool.query(
        `SELECT *
         FROM service_areas
         WHERE business_id = $1
         ORDER BY area_name, area_id`,
        [business.business_id]
    );

    return result.rows;
}

// Update an existing service area
async function updateServiceArea(userId, areaId, data) {
    const business = await getOwnedBusiness(userId);

    const result = await pool.query(
        `UPDATE service_areas
         SET area_name = COALESCE($1, area_name),
             latitude = COALESCE($2, latitude),
             longitude = COALESCE($3, longitude),
             radius_km = COALESCE($4, radius_km)
         WHERE area_id = $5
           AND business_id = $6
         RETURNING *`,
        [
            data.area_name ?? null,
            data.latitude ?? null,
            data.longitude ?? null,
            data.radius_km ?? null,
            areaId,
            business.business_id
        ]
    );

    if (result.rows.length === 0) {
        throw createError('Service area not found', 404);
    }

    return result.rows[0];
}

// Delete a service area
async function deleteServiceArea(userId, areaId) {
    const business = await getOwnedBusiness(userId);

    const result = await pool.query(
        `DELETE FROM service_areas
         WHERE area_id = $1
           AND business_id = $2
         RETURNING area_id`,
        [areaId, business.business_id]
    );

    if (result.rows.length === 0) {
        throw createError('Service area not found', 404);
    }

    return result.rows[0];
}

// Get public service areas of an active business
async function getPublicServiceAreas(businessId) {
    const result = await pool.query(
        `SELECT
            b.business_id,
            COALESCE(
                json_agg(
                    json_build_object(
                        'area_id', s.area_id,
                        'area_name', s.area_name,
                        'latitude', s.latitude,
                        'longitude', s.longitude,
                        'radius_km', s.radius_km
                    )
                    ORDER BY s.area_name, s.area_id
                ) FILTER (WHERE s.area_id IS NOT NULL),
                '[]'::json
            ) AS service_areas
         FROM businesses b
         JOIN users u ON b.owner_id = u.user_id
         LEFT JOIN service_areas s
            ON b.business_id = s.business_id
         WHERE b.business_id = $1
           AND b.status = 'active'
           AND u.status = 'active'
         GROUP BY b.business_id`,
        [businessId]
    );

    if (result.rows.length === 0) {
        throw createError('Business profile not found', 404);
    }

    return result.rows[0].service_areas;
}

module.exports = {
    createServiceArea,
    getMyServiceAreas,
    updateServiceArea,
    deleteServiceArea,
    getPublicServiceAreas
};