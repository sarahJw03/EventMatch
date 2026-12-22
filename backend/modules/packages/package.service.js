const pool = require('../../db');

// Find the business owned by the authenticated user
async function getOwnerBusiness(ownerId) {
    const result = await pool.query(
        `SELECT business_id, status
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

// Create a new package
async function createPackage(ownerId, packageData) {
    const business = await getOwnerBusiness(ownerId);

    if (business.status !== 'active') {
        const error = new Error('Business is suspended');
        error.statusCode = 403;
        throw error;
    }

    const {
        package_name,
        description,
        price,
        currency
    } = packageData;

    const result = await pool.query(
        `INSERT INTO packages (
            business_id,
            package_name,
            description,
            price,
            currency
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [
            business.business_id,
            package_name.trim(),
            description ?? null,
            price,
            currency ?? 'ILS'
        ]
    );

    return result.rows[0];
}

// Get all packages belonging to the authenticated owner
async function getMyPackages(ownerId) {
    const business = await getOwnerBusiness(ownerId);

    const result = await pool.query(
        `SELECT *
         FROM packages
         WHERE business_id = $1
         ORDER BY created_at DESC`,
        [business.business_id]
    );

    return result.rows;
}

// Update an existing package
async function updatePackage(ownerId, packageId, packageData) {
    const business = await getOwnerBusiness(ownerId);

    if (business.status !== 'active') {
        const error = new Error('Business is suspended');
        error.statusCode = 403;
        throw error;
    }

    const allowedFields = [
        'package_name',
        'description',
        'price',
        'currency',
        'is_active'
    ];

    const updates = [];
    const values = [];

    for (const field of allowedFields) {
        if (Object.prototype.hasOwnProperty.call(packageData, field)) {
            let value = packageData[field];

            if (field === 'package_name') {
                value = value.trim();
            }

            values.push(value);
            updates.push(`${field} = $${values.length}`);
        }
    }

    if (updates.length === 0) {
        const error = new Error('No fields provided for update');
        error.statusCode = 400;
        throw error;
    }

    updates.push('updated_at = NOW()');

    values.push(packageId);
    const packageIndex = values.length;

    values.push(business.business_id);
    const businessIndex = values.length;

    const result = await pool.query(
        `UPDATE packages
         SET ${updates.join(', ')}
         WHERE package_id = $${packageIndex}
           AND business_id = $${businessIndex}
         RETURNING *`,
        values
    );

    if (result.rows.length === 0) {
        const error = new Error('Package not found');
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
}

// Deactivate a package using soft delete
async function deletePackage(ownerId, packageId) {
    const business = await getOwnerBusiness(ownerId);

    const result = await pool.query(
        `UPDATE packages
         SET is_active = false,
             updated_at = NOW()
         WHERE package_id = $1
           AND business_id = $2
         RETURNING *`,
        [packageId, business.business_id]
    );

    if (result.rows.length === 0) {
        const error = new Error('Package not found');
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
}

// Get active packages of a public business
async function getPublicPackages(businessId) {
    const businessResult = await pool.query(
        `SELECT b.business_id
         FROM businesses b
         JOIN users u ON b.owner_id = u.user_id
         WHERE b.business_id = $1
           AND b.status = 'active'
           AND u.status = 'active'`,
        [businessId]
    );

    if (businessResult.rows.length === 0) {
        const error = new Error('Business profile not found');
        error.statusCode = 404;
        throw error;
    }

    const result = await pool.query(
        `SELECT
            p.package_id,
            p.business_id,
            p.package_name,
            p.description,
            p.price,
            p.currency
         FROM packages p
         JOIN businesses b ON p.business_id = b.business_id
         JOIN users u ON b.owner_id = u.user_id
         WHERE p.business_id = $1
           AND p.is_active = true
           AND b.status = 'active'
           AND u.status = 'active'
         ORDER BY p.price ASC`,
        [businessId]
    );

    return result.rows;
}

module.exports = {
    createPackage,
    getMyPackages,
    updatePackage,
    deletePackage,
    getPublicPackages
};