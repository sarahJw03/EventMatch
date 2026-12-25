
const { searchBusinesses } = require('./search.service');

// Convert a query parameter into a valid number
function parseNumber(value) {
    if (
        typeof value !== 'string' ||
        value.trim() === ''
    ) {
        return NaN;
    }

    return Number(value);
}

// Handle public business search requests
async function search(req, res) {
    try {
        const {
            latitude,
            longitude,
            radiusKm = '50',
            minPrice = '0',
            maxPrice,
            sortBy = 'distance',
            currency = 'ILS'
        } = req.query;

        const lat = parseNumber(latitude);
        const lon = parseNumber(longitude);
        const radius = parseNumber(radiusKm);
        const min = parseNumber(minPrice);

        const max = maxPrice === undefined
            ? null
            : parseNumber(maxPrice);

        // Validate latitude
        if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
            return res.status(400).json({
                message: 'Invalid latitude'
            });
        }

        // Validate longitude
        if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
            return res.status(400).json({
                message: 'Invalid longitude'
            });
        }

        // Validate search radius
        if (
            !Number.isFinite(radius) ||
            radius <= 0 ||
            radius > 500
        ) {
            return res.status(400).json({
                message: 'Radius must be between 0 and 500 km'
            });
        }

        // Validate minimum price
        if (!Number.isFinite(min) || min < 0) {
            return res.status(400).json({
                message: 'Invalid minimum price'
            });
        }

        // Validate maximum price
        if (
            max !== null &&
            (!Number.isFinite(max) || max < min)
        ) {
            return res.status(400).json({
                message: 'Maximum price must be greater than or equal to minimum price'
            });
        }

        // Validate sorting option
        const allowedSortOptions = [
            'distance',
            'price_asc',
            'price_desc'
        ];

        if (!allowedSortOptions.includes(sortBy)) {
            return res.status(400).json({
                message: 'Invalid sorting option'
            });
        }

        // Validate currency format
        if (
            typeof currency !== 'string' ||
            !/^[A-Za-z]{3}$/.test(currency)
        ) {
            return res.status(400).json({
                message: 'Invalid currency'
            });
        }

        // Execute the search
        const results = await searchBusinesses({
            latitude: lat,
            longitude: lon,
            radiusKm: radius,
            minPrice: min,
            maxPrice: max,
            sortBy,
            currency: currency.toUpperCase()
        });

        // Return search results
        return res.status(200).json({
            count: results.length,
            results
        });

    } catch (error) {
        console.error('Search error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

module.exports = {
    search
};
