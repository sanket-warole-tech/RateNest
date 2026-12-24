
const pool = require("../config/db");
const bcrypt = require("bcryptjs");

// REUSABLE INPUT VALIDATION
const validateUserInput = ({ name, email, address, password }) => {
    if (!name || name.trim().length < 20 || name.trim().length > 60) {
        return "Name must be between 20 and 60 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailRegex.test(email.trim())) {
        return "Please enter a valid email address";
    }

    if (!address || address.trim().length > 400) {
        return "Address is required and must not exceed 400 characters";
    }

    if (
        !password ||
        password.length < 8 ||
        password.length > 16 ||
        !/[A-Z]/.test(password) ||
        !/[^A-Za-z0-9]/.test(password)
    ) {
        return "Password must be 8-16 characters and contain at least one uppercase letter and one special character";
    }

    return null;
};

const validateStoreInput = ({ name, email, address }) => {
    if (!name || name.trim().length < 20 || name.trim().length > 60) {
        return "Store name must be between 20 and 60 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailRegex.test(email.trim())) {
        return "Please enter a valid store email address";
    }

    if (!address || address.trim().length > 400) {
        return "Store address is required and must not exceed 400 characters";
    }

    return null;
};

// ADMIN DASHBOARD STATISTICS
const getDashboardStats = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                (SELECT COUNT(*) FROM users) AS total_users,
                (SELECT COUNT(*) FROM stores) AS total_stores,
                (SELECT COUNT(*) FROM ratings) AS total_ratings
        `);

        res.status(200).json({
            success: true,
            statistics: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics"
        });
    }
};

// ADD USER: ADMIN, NORMAL USER OR STORE OWNER
const addUser = async (req, res) => {
    try {
        const { name, email, password, address, role } = req.body;

        // Admin can create all three supported account types
        if (!["ADMIN", "USER", "STORE_OWNER"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role"
            });
        }

        const validationError = validateUserInput({
            name,
            email,
            address,
            password
        });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email.trim()]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (name, email, password, address, role)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, name, email, address, role`,
            [
                name.trim(),
                email.trim(),
                hashedPassword,
                address.trim(),
                role
            ]
        );

        res.status(201).json({
            success: true,
            message: `${role === "STORE_OWNER" ? "Store Owner" : "User"} account created successfully`,
            user: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to create user"
        });
    }
};

// ADD STORE
const addStore = async (req, res) => {
    try {
        const { name, email, address, owner_id } = req.body;

        const validationError = validateStoreInput({
            name,
            email,
            address
        });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        if (!Number.isInteger(Number(owner_id)) || Number(owner_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid Store Owner ID"
            });
        }

        const owner = await pool.query(
            "SELECT id FROM users WHERE id = $1 AND role = 'STORE_OWNER'",
            [owner_id]
        );

        if (owner.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid Store Owner ID"
            });
        }

        const result = await pool.query(
            `INSERT INTO stores (name, email, address, owner_id)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                name.trim(),
                email.trim(),
                address.trim(),
                owner_id
            ]
        );

        res.status(201).json({
            success: true,
            message: "Store created successfully",
            store: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to create store"
        });
    }
};

// GET ALL USERS WITH FILTERING AND SORTING
const getUsers = async (req, res) => {
    try {
        const {
            name = "",
            email = "",
            address = "",
            role = "",
            sortBy = "name",
            order = "ASC"
        } = req.query;

        const allowedColumns = [
            "name",
            "email",
            "address",
            "role",
            "created_at"
        ];

        const sortColumn = allowedColumns.includes(sortBy)
            ? sortBy
            : "name";

        const sortOrder = order.toUpperCase() === "DESC" ? "DESC" : "ASC";

        const result = await pool.query(
            `SELECT
                u.id,
                u.name,
                u.email,
                u.address,
                u.role,
                u.created_at,
                CASE
                    WHEN u.role = 'STORE_OWNER' THEN (
                        SELECT ROUND(AVG(r.rating), 2)
                        FROM stores s
                        LEFT JOIN ratings r ON r.store_id = s.id
                        WHERE s.owner_id = u.id
                    )
                    ELSE NULL
                END AS rating
             FROM users u
             WHERE u.name ILIKE $1
               AND u.email ILIKE $2
               AND u.address ILIKE $3
               AND ($4 = '' OR u.role = $4)
             ORDER BY ${sortColumn} ${sortOrder}`,
            [
                `%${name}%`,
                `%${email}%`,
                `%${address}%`,
                role
            ]
        );

        res.status(200).json({
            success: true,
            count: result.rows.length,
            users: result.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch users"
        });
    }
};

// GET ALL STORES WITH AVERAGE RATINGS
const getStores = async (req, res) => {
    try {
        const {
            name = "",
            email = "",
            address = "",
            sortBy = "name",
            order = "ASC"
        } = req.query;

        const allowedColumns = [
            "name",
            "email",
            "address",
            "created_at",
            "rating"
        ];

        const sortColumn = allowedColumns.includes(sortBy)
            ? sortBy
            : "name";

        const sortOrder = order.toUpperCase() === "DESC" ? "DESC" : "ASC";

        const result = await pool.query(
            `SELECT
                s.id,
                s.name,
                s.email,
                s.address,
                s.owner_id,
                COALESCE(ROUND(AVG(r.rating), 2), 0) AS rating
             FROM stores s
             LEFT JOIN ratings r ON r.store_id = s.id
             WHERE s.name ILIKE $1
               AND s.email ILIKE $2
               AND s.address ILIKE $3
             GROUP BY s.id
             ORDER BY ${sortColumn} ${sortOrder}`,
            [
                `%${name}%`,
                `%${email}%`,
                `%${address}%`
            ]
        );

        res.status(200).json({
            success: true,
            count: result.rows.length,
            stores: result.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch stores"
        });
    }
};

// GET COMPLETE USER DETAILS
const getUserDetails = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT
                u.id,
                u.name,
                u.email,
                u.address,
                u.role,
                CASE
                    WHEN u.role = 'STORE_OWNER' THEN (
                        SELECT ROUND(AVG(r.rating), 2)
                        FROM stores s
                        LEFT JOIN ratings r ON r.store_id = s.id
                        WHERE s.owner_id = u.id
                    )
                    ELSE NULL
                END AS rating
             FROM users u
             WHERE u.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            user: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch user details"
        });
    }
};

module.exports = {
    getDashboardStats,
    addUser,
    addStore,
    getUsers,
    getStores,
    getUserDetails
};
