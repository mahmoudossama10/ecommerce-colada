function errorHandler(err, req, res, next) {
  console.error("🔥 Error:", err.stack || err.message);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  return res.status(statusCode).json({
    error: message,
    // optionally in production you can format responses differently
    path: req.originalUrl,
    method: req.method
  });
}

module.exports = errorHandler;