const express = require("express");
const router = express.Router();

const {
    getStores,
    submitRating,
    updateRating
} = require("../controllers/userController");

const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

const { body, param, validationResult } = require("express-validator");

const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array().map(error => error.msg)
        });
    }

    next();
};

// All routes require a logged-in Normal User
router.use(authenticateToken, authorizeRoles("USER"));

// View and search stores
router.get("/stores", getStores);

// Submit a rating
router.post(
    "/ratings",
    body("store_id").isInt({ min: 1 }).withMessage("Valid store ID is required"),
    body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
    validate,
    submitRating
);

// Update an existing rating
router.put(
    "/ratings/:storeId",
    param("storeId").isInt({ min: 1 }).withMessage("Invalid store ID"),
    body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
    validate,
    updateRating
);

module.exports = router;