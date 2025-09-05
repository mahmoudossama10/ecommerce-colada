const express = require("express");
const router = express.Router();
const Order = require("../models/order");
const auth = require("../middleware/auth");  // Protect with JWT
const authorize = require("../middleware/authorize");

// 🔝 Top Selling Products (by total quantity sold)
router.get("/top-products", auth, authorize(["admin", "manager"]), async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          totalSold: { $sum: "$items.quantity" }
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 }
    ]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 💰 Revenue by Category
router.get("/revenue-by-category", auth, authorize(["admin", "manager"]), async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $unwind: "$items" },
      {
        $lookup: {
          from: "products",
          localField: "items.productId",
          foreignField: "_id",
          as: "product"
        }
      },
      { $unwind: "$product" },
      {
        $group: {
          _id: "$product.category",
          totalRevenue: {
            $sum: { $multiply: ["$items.quantity", "$items.price"] }
          }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📊 Average Order Value per User
router.get("/avg-order-value", auth, authorize(["admin", "manager"]), async (req, res) => {
  try {
    const result = await Order.aggregate([
      {
        $project: {
          userId: 1,
          totalOrderValue: {
            $sum: {
              $map: {
                input: "$items",
                as: "i",
                in: { $multiply: ["$$i.price", "$$i.quantity"] }
              }
            }
          }
        }
      },
      {
        $group: {
          _id: "$userId",
          avgOrderValue: { $avg: "$totalOrderValue" }
        }
      }
    ]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;