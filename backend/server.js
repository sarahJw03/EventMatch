const express = require('express');
const pool = require('./db');

const authRoutes = require('./modules/auth/auth.routes');
const businessRoutes = require('./modules/business/business.routes');
const packageRoutes = require('./modules/packages/package.routes');
const searchRoutes = require('./modules/search/search.routes');
const serviceAreaRoutes = require('./modules/serviceAreas/serviceArea.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

// Authentication routes
app.use('/api/auth', authRoutes);

// Business routes
app.use('/api/businesses', businessRoutes);

// Package routes
app.use('/api/packages', packageRoutes);

// Search and comparison routes
app.use('/api/search', searchRoutes);

// Service area routes
app.use('/api/service-areas', serviceAreaRoutes);

// Main API endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'EventMatch API is running successfully!'
    });
});

// Server and database health check
app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');

        res.json({
            status: 'success',
            server: 'running',
            database: 'connected'
        });
    } catch (error) {
        console.error(
            'Database connection failed:',
            error.message
        );

        res.status(503).json({
            status: 'error',
            server: 'running',
            database: 'disconnected'
        });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(
        `EventMatch server running on port ${PORT}`
    );
});