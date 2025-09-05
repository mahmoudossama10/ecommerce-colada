module.exports = function (req, res, next) {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  console.log(req.user);
  console.log(req.user.role);
  return res.status(403).json({ error: "Forbidden: Admins only" });
};