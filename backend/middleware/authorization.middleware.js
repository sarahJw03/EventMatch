// Authorize users based on their assigned roles
function authorize(...allowedRoles) {

    return (req, res, next) => {

        // Ensure the user is authenticated
        if (!req.user) {
            return res.status(401).json({
                message: 'Authentication is required'
            });
        }

        // Check if the user's role is allowed
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Access denied: insufficient permissions'
            });
        }

        // Continue to the authorized route
        next();
    };
}

module.exports = {
    authorize
};