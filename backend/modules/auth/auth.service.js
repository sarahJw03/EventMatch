const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../../db');

// Register a new business owner
async function registerUser({ full_name, email, password, phone }) {

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await pool.query(
        'SELECT user_id FROM users WHERE LOWER(email) = $1',
        [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
        const error = new Error('Email already registered');
        error.statusCode = 409;
        throw error;
    }

    const passwordHash = await bcrypt.hash(password, 12);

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

// Login an existing user
async function loginUser({ email, password }) {

    const normalizedEmail = email.trim().toLowerCase();

    const result = await pool.query(
        `SELECT user_id, full_name, email, password_hash,
                phone, role, status
         FROM users
         WHERE LOWER(email) = $1`,
        [normalizedEmail]
    );

    const user = result.rows[0];

    if (!user) {
        const error = new Error('Invalid email or password');
        error.statusCode = 401;
        throw error;
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!isPasswordValid) {
        const error = new Error('Invalid email or password');
        error.statusCode = 401;
        throw error;
    }

    if (user.status !== 'active') {
        const error = new Error('Account is not active');
        error.statusCode = 403;
        throw error;
    }

    // Generate JWT access token
    const token = jwt.sign(
        {
            user_id: user.user_id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d',
            algorithm: 'HS256'
        }
    );

    // Remove password hash from the response
    delete user.password_hash;

    return {
        user,
        token
    };
}

module.exports = {
    registerUser,
    loginUser
};