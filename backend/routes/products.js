const express = require("express");
const router = express.Router();
const Product = require("../models/product");
const { body, validationResult } = require("express-validator");
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const admin = require("../middleware/admin");

// 👑 Only admins can create products
router.post(
  "/",
  auth,
  authorize(["admin"]),
  [
    body("name").isString().notEmpty().withMessage("Name is required"),
    body("category").isString().notEmpty().withMessage("Category is required"),
    body("price").isNumeric().withMessage("Price must be a number"),
    body("stock").isInt({ min: 0 }).withMessage("Stock must be a non-negative integer"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // 🔥 return validation error nicely
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const product = new Product(req.body);
      await product.save();
      res.json(product);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// Get products with pagination, filtering, sorting
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, category, sortBy = "createdAt" } = req.query;

    // Only get products not soft-deleted
    const filter = { deletedAt: null };
    if (category) filter.category = category;

    const products = await Product.find(filter)
      .sort({ [sortBy]: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const count = await Product.countDocuments(filter);

    res.json({
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      data: products
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get single product by ID
router.get("/:id", async (req, res) => {
  try {
    const filter = { deletedAt: null };
    if (category) filter.category = category;

    // const product = await Product.find(filter)
    //   .sort({ [sortBy]: 1 })
    //   .skip((page - 1) * limit)
    //   .limit(parseInt(limit));
    const product = await Product.findById(req.params.id);
    if (!product || product.deletedAt) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
});

// Update product
router.put(
  "/:id",
  auth,
  authorize(["admin"]),
  [
    body("name").optional().isString(),
    body("category").optional().isString(),
    body("price").optional().isNumeric().withMessage("Price must be numeric"),
    body("stock").optional().isInt({ min: 0 }).withMessage("Stock must be >= 0"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const product = await Product.findOneAndUpdate(
        { _id: req.params.id, deletedAt: null },
        req.body,
        { new: true }
      );
      if (!product) return res.status(404).json({ error: "Product not found or deleted" });
      res.json(product);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// Delete product
router.delete("/:id", auth, authorize(["admin"]), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    product.deletedAt = new Date();
    product.deletedBy = req.user.id;
    await product.save();

    res.json({ message: "Product soft deleted", product });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get("/deleted/all", auth, authorize(["admin"]), async (req, res) => {
  try {
    const deletedProducts = await Product.find({ deletedAt: { $ne: null } })
      .populate("deletedBy", "name email role");
    res.json(deletedProducts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;