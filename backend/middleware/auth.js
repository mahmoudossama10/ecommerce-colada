const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  // Grab Authorization header (Bearer token)
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ error: "Authorization header missing" });

  // Expected format: Bearer <token>
  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret123");

    // 👌 attach decoded info to request
    req.user = {
      id: decoded.userId,
      role: decoded.role,
      iat: decoded.iat,
      exp: decoded.exp, // optional but useful for expiry checks/logs
    };

    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};