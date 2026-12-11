
const express = require("express");
const router = express.Router();

const {
  createOrder,
  getAllOrders,
  getAllOrdersAdmin,
  updateOrderStatus,
} = require("../controllers/orderController");

const protect = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Customer: Create an order
router.post("/", protect, createOrder);

// Customer: Fetch their own orders
router.get("/", protect, getAllOrders);

// Admin: Fetch all customer orders
router.get(
  "/admin",
  protect,
  adminMiddleware,
  getAllOrdersAdmin
);

// Admin: Update order status
router.put(
  "/admin/:id/status",
  protect,
  adminMiddleware,
  updateOrderStatus
);

module.exports = router;
