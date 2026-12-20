
const jwt = require('jsonwebtoken');
const pool = require('../db');

// Authenticate users before accessing protected routes
async function authenticate(req, res, next) {

    // Extract the Authorization header
    const authHeader = req.headers.authorization;

    // Check if a Bearer token was provided
    if (!authHeader || !/^Bearer\s+\S+$/i.test(authHeader)) {
        return res.status(401).json({
            message: 'Authentication token is required'
        });
    }

    const token = authHeader.split(/\s+/)[1];

    let decoded;

    // Verify the JWT signature and expiration
    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }

    // Validate the token payload
    if (
        typeof decoded.user_id !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(decoded.user_id)
    ) {
        return res.status(401).json({
            message: 'Invalid token payload'
        });
    }

    try {

        // Retrieve the current user from the database
        const result = await pool.query(
            `SELECT user_id, full_name, email,
                    phone, role, status
             FROM users
             WHERE user_id = $1`,
            [decoded.user_id]
        );

        const user = result.rows[0];

        // Check if the user still exists
        if (!user) {
            return res.status(401).json({
                message: 'User not found'
            });
        }

        // Prevent suspended accounts from accessing the system
        if (user.status !== 'active') {
            return res.status(403).json({
                message: 'Account is not active'
            });
        }

        // Attach current user information to the request
        req.user = user;

        // Continue to the protected route
        next();

    } catch (error) {
        console.error('Authentication error:', error.message);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

module.exports = {
    authenticate
};
