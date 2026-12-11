
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.get("/dashboard", protect, adminMiddleware, (req, res) => {
  res.status(200).json({
    message: "Welcome to the Admin Dashboard!",
    user: req.user,
  });
});

module.exports = router;
