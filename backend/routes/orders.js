const express = require("express");
const { body, validationResult } = require("express-validator");
const mongoose = require("mongoose");
const router = express.Router();
const Order = require("../models/order");
const Product = require("../models/product");
const auth = require("../middleware/auth");  // Protect with JWT
const authorize = require("../middleware/authorize");

// ✅ Place an order (now takes userId from token, not body)
router.post(
  "/",
  auth,
  authorize(["user", "admin"]),
  [
    body("items")
      .isArray({ min: 1 })
      .withMessage("Items must be a non-empty array"),

    body("items.*.productId")
      .custom((value) => mongoose.Types.ObjectId.isValid(value))
      .withMessage("Invalid productId"),

    body("items.*.quantity")
      .isInt({ min: 1 })
      .withMessage("Quantity must be a positive integer"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const userId = req.user.userId;
      const { items } = req.body;

      // Fetch product prices and validate stock
      const populatedItems = await Promise.all(
        items.map(async (i) => {
          const product = await Product.findById(i.productId);
          if (!product) throw new Error(`Product ${i.productId} not found`);

          if (product.stock < i.quantity) {
            throw new Error(`Not enough stock for ${product.name}`);
          }

          // Deduct stock
          product.stock -= i.quantity;
          await product.save();

          return {
            productId: i.productId,
            quantity: i.quantity,
            price: product.price,
          };
        })
      );

      const order = new Order({ userId, items: populatedItems });
      await order.save();

      res.json(order);
    } catch (err) {
      next(err);
    }
  }
);

// ✅ Get orders for *current* logged-in user
router.get("/", auth, authorize(["user", "admin", "support"]), async (req, res) => {
  try {
    let query = {};
    if (req.user.role === "user") {
      query.userId = req.user.id; // restrict normal users to their own orders
    }
    const orders = await Order.find(query).populate("items.productId", "name category price");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;