
const bcrypt = require('bcrypt');
const pool = require('../../db');

// Register a new business owner
async function registerUser({ full_name, email, password, phone }) {

    // Normalize the email address
    const normalizedEmail = email.trim().toLowerCase();

    // Check if the email already exists
    const existingUser = await pool.query(
        'SELECT user_id FROM users WHERE LOWER(email) = $1',
        [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
        const error = new Error('Email already registered');
        error.statusCode = 409;
        throw error;
    }

    // Hash the password securely
    const passwordHash = await bcrypt.hash(password, 12);

    // Insert the new user into the database
    const result = await pool.query(
        `INSERT INTO users
        (full_name, email, password_hash, phone, role, status)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING user_id, full_name, email, phone,
                  role, status, created_at`,
        [
            full_name.trim(),
            normalizedEmail,
            passwordHash,
            phone || null,
            'business_owner',
            'active'
        ]
    );

    return result.rows[0];
}

module.exports = {
    registerUser
};
