// authorize.js
/**
 * Middleware for role-based access
 * 
 * Example:
 *   authorize(["admin", "manager"])
 *   -> only users with role "admin" or "manager" can access
 */
module.exports = function (allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized: Missing user" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: "Forbidden: Insufficient permissions",
        required: allowedRoles,
        actual: req.user.role,
      });
    }

    next();
  };
};