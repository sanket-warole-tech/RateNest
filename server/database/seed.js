require("dotenv").config();

const bcrypt = require("bcryptjs");
const pool = require("../config/db");

const seedDatabase = async () => {
    try {
        // Hash passwords
        const adminPassword = await bcrypt.hash("Admin@123", 10);
        const ownerPassword = await bcrypt.hash("Store@123", 10);

        // Create Admin
        await pool.query(
            `INSERT INTO users (name, email, password, address, role)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (email) DO NOTHING`,
            [
                "RateNest System Admin",
                "admin@ratenest.com",
                adminPassword,
                "Pune, Maharashtra, India",
                "ADMIN"
            ]
        );

        // Create Store Owner
        await pool.query(
            `INSERT INTO users (name, email, password, address, role)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (email) DO NOTHING`,
            [
                "RateNest Store Owner",
                "owner@ratenest.com",
                ownerPassword,
                "Pune, Maharashtra, India",
                "STORE_OWNER"
            ]
        );

        // Find Store Owner ID
        const ownerResult = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            ["owner@ratenest.com"]
        );

        const ownerId = ownerResult.rows[0].id;

        // Create Sample Store if it doesn't already exist
        // Check whether sample store already exists
const storeResult = await pool.query(
    "SELECT id FROM stores WHERE email = $1",
    ["store@ratenest.com"]
);

// Create sample store if it does not exist
if (storeResult.rows.length === 0) {
    await pool.query(
        `INSERT INTO stores (name, email, address, owner_id)
         VALUES ($1, $2, $3, $4)`,
        [
            "RateNest Demo Retail Store",
            "store@ratenest.com",
            "Pune, Maharashtra, India",
            ownerId
        ]
    );
}

        console.log("Initial accounts and sample store created successfully.");

    } catch (error) {
        console.error("Database seeding failed:", error.message);
    } finally {
        await pool.end();
    }
};

seedDatabase();