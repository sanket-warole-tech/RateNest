const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
    addUser,
    addStore,
    getUsers,
    getStores,
    getUserDetails
} = require("../controllers/adminController");

const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    signupValidation,
    validate
} = require("../validators/authValidator");

// All routes require Admin authentication
router.use(authenticateToken, authorizeRoles("ADMIN"));

router.get("/dashboard", getDashboardStats);

router.post("/users", signupValidation, validate, addUser);

router.get("/users", getUsers);

router.get("/users/:id", getUserDetails);

router.post("/stores", addStore);

router.get("/stores", getStores);

module.exports = router;