const express = require('express');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        message: 'EventMatch API is running successfully!'
    });
});

app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');

        res.json({
            status: 'success',
            server: 'running',
            database: 'connected'
        });
    } catch (error) {
        console.error('Database connection failed:', error.message);

        res.status(503).json({
            status: 'error',
            server: 'running',
            database: 'disconnected'
        });
    }
});

app.listen(PORT, () => {
    console.log(`EventMatch server running on port ${PORT}`);
});