const express = require("express");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/userController");

router.post("/register", registerUser);


router.post("/login", loginUser);
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        message: "You are authorized",
        user: req.user
    });
});


module.exports = router;