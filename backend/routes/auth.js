const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const router = express.Router();
const loginLimiter = require("../middleware/rateLimiter");

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: "User already exists" });
    }

    const user = new User({ name, email, password, role: role || "user" });
    await user.save();

    res.json({ message: "User registered successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login
router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { email, password, remember } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    // Always issue short-lived access token
    const accessToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "15m" }
    );

    let refreshToken = null;

    if (remember) {
      refreshToken = jwt.sign(
        { userId: user._id },
        process.env.JWT_REFRESH_SECRET || "refreshsecret123",
        { expiresIn: "7d" }
      );
      user.refreshToken = refreshToken;
      await user.save();
    }

    res.json({ accessToken, refreshToken });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/refresh", async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ error: "No refresh token" });

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || "refreshsecret123");

    // Optional: check DB to ensure refresh token is still valid
    const user = await User.findById(decoded.userId);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(403).json({ error: "Invalid refresh token" });
    }

    // Issue new access token
    const newAccess = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "15m" }
    );

    res.json({ accessToken: newAccess });
  } catch (err) {
    return res.status(403).json({ error: "Invalid or expired refresh token" });
  }
});

// Logout
router.post("/logout", async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: "No refresh token provided" });
    }

    // Remove refresh token from user record (invalidate it)
    const user = await User.findOne({ refreshToken });
    if (!user) {
      return res.status(400).json({ error: "Refresh token not found" });
    }

    user.refreshToken = null;
    await user.save();

    return res.json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error: " + err.message });
  }
});

module.exports = router;