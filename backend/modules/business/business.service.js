
const pool = require('../../db');

// Create a new business profile
async function createBusiness(ownerId, businessData) {

    const {
        business_name,
        description,
        phone,
        whatsapp_number,
        instagram_url,
        facebook_url,
        address,
        latitude,
        longitude
    } = businessData;

    try {
        const result = await pool.query(
            `INSERT INTO businesses (
                owner_id,
                business_name,
                description,
                phone,
                whatsapp_number,
                instagram_url,
                facebook_url,
                address,
                latitude,
                longitude
            )
            VALUES (
                $1, $2, $3, $4, $5,
                $6, $7, $8, $9, $10
            )
            RETURNING *`,
            [
                ownerId,
                business_name.trim(),
                description ?? null,
                phone ?? null,
                whatsapp_number ?? null,
                instagram_url ?? null,
                facebook_url ?? null,
                address ?? null,
                latitude ?? null,
                longitude ?? null
            ]
        );

        return result.rows[0];

    } catch (error) {

        if (
            error.code === '23505' &&
            error.constraint === 'businesses_owner_id_key'
        ) {
            const duplicateError = new Error(
                'Business profile already exists'
            );

            duplicateError.statusCode = 409;
            throw duplicateError;
        }

        throw error;
    }
}

// Get the authenticated owner's business profile
async function getMyBusiness(ownerId) {

    const result = await pool.query(
        `SELECT *
         FROM businesses
         WHERE owner_id = $1`,
        [ownerId]
    );

    if (result.rows.length === 0) {
        const error = new Error('Business profile not found');
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
}

// Update the authenticated owner's business profile
async function updateBusiness(ownerId, businessData) {

    const allowedFields = [
        'business_name',
        'description',
        'phone',
        'whatsapp_number',
        'instagram_url',
        'facebook_url',
        'address',
        'latitude',
        'longitude'
    ];

    const updates = [];
    const values = [];

    for (const field of allowedFields) {

        if (businessData[field] !== undefined) {

            let value = businessData[field];

            if (field === 'business_name') {
                value = value.trim();
            }

            values.push(value);
            updates.push(`${field} = $${values.length}`);
        }
    }

    if (updates.length === 0) {
        const error = new Error('No valid fields to update');
        error.statusCode = 400;
        throw error;
    }

    updates.push('updated_at = NOW()');
    values.push(ownerId);

    const result = await pool.query(
        `UPDATE businesses
         SET ${updates.join(', ')}
         WHERE owner_id = $${values.length}
         RETURNING *`,
        values
    );

    if (result.rows.length === 0) {
        const error = new Error('Business profile not found');
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
}

// Get all active businesses for public browsing
async function getAllBusinesses() {

    const result = await pool.query(
        `SELECT
            b.business_id,
            b.business_name,
            b.description,
            b.phone,
            b.whatsapp_number,
            b.instagram_url,
            b.facebook_url,
            b.address,
            b.latitude,
            b.longitude
         FROM businesses b
         INNER JOIN users u
            ON b.owner_id = u.user_id
         WHERE b.status = 'active'
           AND u.status = 'active'
           AND u.role = 'business_owner'
         ORDER BY b.created_at DESC, b.business_id ASC`
    );

    return result.rows;
}

// Get a specific active business by ID
async function getBusinessById(businessId) {

    const result = await pool.query(
        `SELECT
            b.business_id,
            b.business_name,
            b.description,
            b.phone,
            b.whatsapp_number,
            b.instagram_url,
            b.facebook_url,
            b.address,
            b.latitude,
            b.longitude
         FROM businesses b
         INNER JOIN users u
            ON b.owner_id = u.user_id
         WHERE b.business_id = $1
           AND b.status = 'active'
           AND u.status = 'active'
           AND u.role = 'business_owner'`,
        [businessId]
    );

    if (result.rows.length === 0) {
        const error = new Error('Business profile not found');
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
}

module.exports = {
    createBusiness,
    getMyBusiness,
    updateBusiness,
    getAllBusinesses,
    getBusinessById
};
