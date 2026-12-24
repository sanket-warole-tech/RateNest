const express = require("express");
const cors = require("cors");
const adminRoutes = require("./routes/adminRoutes");
const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const app = express();
const ownerRoutes = require("./routes/ownerRoutes");

// Middlewares
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// Specific route before general route
app.use("/api/owner", ownerRoutes);
app.use("/api", userRoutes);
// Test API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to RateNest API"
    });
});

// Database connection test
app.get("/api/health/db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.status(200).json({
            success: true,
            message: "PostgreSQL connected successfully",
            time: result.rows[0].now
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

module.exports = app;