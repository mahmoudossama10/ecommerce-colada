const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const errorHandler = require("./middleware/errorHandler");
require("dotenv").config();

const app = express();
app.use(bodyParser.json());

// 404 handler
// app.use((req, res, next) => {
//   const error = new Error(`Not Found - ${req.originalUrl}`);
//   error.statusCode = 404;
//   next(error);
// });

// app.use(errorHandler);

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "API is working 🚀" });
});

const cors = require("cors");

app.use(cors({
  origin: "http://localhost:5173",  // allow frontend
  credentials: true                 // allow cookies/authorization headers
}));

// Routes
const productRoutes = require("./routes/products");
const orderRoutes = require("./routes/orders");
const analyticsRoutes = require("./routes/analytics");

const authRoutes = require("./routes/auth");

app.use("/products", productRoutes);
app.use("/orders", orderRoutes);
app.use("/analytics", analyticsRoutes);

app.use("/auth", authRoutes);

const PORT = process.env.PORT || 5000;

// const cors = require("cors");
// app.use(cors({ origin: "http://localhost:5173", credentials: true }));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("MongoDB connected!");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => console.error(err));