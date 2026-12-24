const express = require("express");

const router = express.Router();

// Controllers
const {
    register,
    login,
    changePassword
} = require("../controllers/authController");

// Middleware
const {
    authenticateToken
} = require("../middleware/authMiddleware");

// Validators
const {
    signupValidation,
    loginValidation,
    validate
} = require("../validators/authValidator");

// Public routes
router.post("/signup", signupValidation, validate, register);

router.post("/login", loginValidation, validate, login);

// Protected routes
router.put(
    "/change-password",
    authenticateToken,
    changePassword
);

module.exports = router;