
const express = require("express");

const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
    deleteProduct

} = require("../controllers/productController");

const protect = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Public routes: customers can view products
router.get("/", getProducts);
router.get("/:id", getProductById);

// Admin only: create products
router.post("/", protect, adminMiddleware, createProduct);
// Admin only: update product
router.put("/:id", protect, adminMiddleware, updateProduct);
// Admin only: delete product
router.delete("/:id", protect, adminMiddleware, deleteProduct);

module.exports = router;
