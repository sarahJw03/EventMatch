
const pool = require('../../db');

// Average radius of the Earth in kilometers
const EARTH_RADIUS_KM = 6371;

// Convert degrees to radians
function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

// Calculate the distance between two geographic locations
function calculateDistance(lat1, lon1, lat2, lon2) {
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;

    // Prevent floating-point rounding errors
    const safeA = Math.min(1, Math.max(0, a));

    const c = 2 * Math.atan2(
        Math.sqrt(safeA),
        Math.sqrt(1 - safeA)
    );

    return EARTH_RADIUS_KM * c;
}

// Check whether the event is covered by a service area
function coversEvent(latitude, longitude, serviceAreas) {
    // Fall back to distance-based search when no areas exist
    if (serviceAreas.length === 0) {
        return true;
    }

    // At least one service area must cover the event
    return serviceAreas.some(area => {
        const distance = calculateDistance(
            latitude,
            longitude,
            Number(area.latitude),
            Number(area.longitude)
        );

        return distance <= Number(area.radius_km);
    });
}

// Search for active businesses and compare their packages
async function searchBusinesses({
    latitude,
    longitude,
    radiusKm = 50,
    minPrice = 0,
    maxPrice = null,
    sortBy = 'distance',
    currency = 'ILS'
}) {
    // Retrieve active businesses, packages and service areas
    const query = `
        SELECT
            b.business_id,
            b.business_name,
            b.description AS business_description,
            b.phone,
            b.whatsapp_number,
            b.instagram_url,
            b.facebook_url,
            b.address,
            b.latitude,
            b.longitude,
            p.package_id,
            p.package_name,
            p.description AS package_description,
            p.price,
            p.currency,
            COALESCE(
                (
                    SELECT json_agg(
                        json_build_object(
                            'latitude', sa.latitude,
                            'longitude', sa.longitude,
                            'radius_km', sa.radius_km
                        )
                    )
                    FROM service_areas sa
                    WHERE sa.business_id = b.business_id
                ),
                '[]'::json
            ) AS service_areas
        FROM businesses b
        JOIN users u
            ON b.owner_id = u.user_id
        JOIN packages p
            ON b.business_id = p.business_id
        WHERE b.status = 'active'
          AND u.status = 'active'
          AND u.role = 'business_owner'
          AND p.is_active = true
          AND b.latitude IS NOT NULL
          AND b.longitude IS NOT NULL
          AND p.currency = $1
          AND p.price >= $2
          AND ($3::numeric IS NULL OR p.price <= $3)
    `;

    // Execute the parameterized SQL query
    const { rows } = await pool.query(query, [
        currency,
        minPrice,
        maxPrice
    ]);

    // Calculate the distance between the event and each business
    const results = rows.map(row => ({
        ...row,
        price: Number(row.price),
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
        distance_km: calculateDistance(
            latitude,
            longitude,
            Number(row.latitude),
            Number(row.longitude)
        )
    }));

    // Apply search radius and service area coverage
    const filteredResults = results.filter(item =>
        item.distance_km <= radiusKm &&
        coversEvent(
            latitude,
            longitude,
            item.service_areas
        )
    );

    // Sort results by distance or price
    filteredResults.sort((a, b) => {
        let difference;

        if (sortBy === 'price_asc') {
            difference = a.price - b.price;
        } else if (sortBy === 'price_desc') {
            difference = b.price - a.price;
        } else {
            difference = a.distance_km - b.distance_km;
        }

        return difference ||
            a.package_id.localeCompare(b.package_id);
    });

    // Remove internal service area data and round distances
    return filteredResults.map(({ service_areas, ...item }) => ({
        ...item,
        distance_km: Number(item.distance_km.toFixed(2))
    }));
}

// Export service functions
module.exports = {
    calculateDistance,
    coversEvent,
    searchBusinesses
};
