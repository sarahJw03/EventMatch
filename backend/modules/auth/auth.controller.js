const authService = require('./auth.service');

// Register a new business owner
async function register(req, res) {
    try {
        const { full_name, email, password, phone } = req.body || {};

        // Validate required fields
        if (
            typeof full_name !== 'string' ||
            !full_name.trim() ||
            typeof email !== 'string' ||
            !email.trim() ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'Full name, email and password are required'
            });
        }

        // Validate email format
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                message: 'Invalid email address'
            });
        }

        // Validate password length
        if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters and at most 72 bytes'
            });
        }

        // Validate database field limits
        if (
            full_name.trim().length > 150 ||
            email.trim().length > 255 ||
            (phone != null &&
                (typeof phone !== 'string' || phone.length > 30))
        ) {
            return res.status(400).json({
                message: 'Invalid field length or type'
            });
        }

        // Call the authentication service
        const user = await authService.registerUser({
            full_name,
            email,
            password,
            phone
        });

        return res.status(201).json({
            message: 'User registered successfully',
            user
        });

    } catch (error) {
        if (error.statusCode === 409 || error.code === '23505') {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        console.error('Registration error:', error.message);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// Login an existing user
async function login(req, res) {
    try {
        const { email, password } = req.body || {};

        // Validate required fields
        if (
            typeof email !== 'string' ||
            !email.trim() ||
            typeof password !== 'string' ||
            !password
        ) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        // Validate email format and length
        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            email.trim().length > 255
        ) {
            return res.status(400).json({
                message: 'Invalid email address'
            });
        }

        // Validate password length
        if (
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Invalid password length'
            });
        }

        // Call the authentication service
        const result = await authService.loginUser({
            email,
            password
        });

        return res.status(200).json({
            message: 'Login successful',
            user: result.user,
            token: result.token
        });

    } catch (error) {
        if (error.statusCode === 401 || error.statusCode === 403) {
            return res.status(error.statusCode).json({
                message: error.message
            });
        }

        console.error('Login error:', error.message);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

module.exports = {
    register,
    login
};