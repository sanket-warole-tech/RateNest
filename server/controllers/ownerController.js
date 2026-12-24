const pool = require("../config/db");

// Store Owner Dashboard
const getOwnerDashboard = async (req, res) => {
    try {
        const ownerId = req.user.id;

        const result = await pool.query(
            `SELECT
                s.id AS store_id,
                s.name AS store_name,
                s.address AS store_address,
                COALESCE(
                    ROUND(AVG(r.rating) OVER (PARTITION BY s.id)::numeric, 2),
                    0
                ) AS average_rating,
                u.id AS user_id,
                u.name AS user_name,
                u.email AS user_email,
                r.rating AS submitted_rating,
                r.created_at AS rating_date
             FROM stores s
             LEFT JOIN ratings r ON s.id = r.store_id
             LEFT JOIN users u ON r.user_id = u.id
             WHERE s.owner_id = $1
             ORDER BY s.name ASC, u.name ASC`,
            [ownerId]
        );

        // Organize results store-wise
        const storesMap = new Map();

        result.rows.forEach(row => {
            if (!storesMap.has(row.store_id)) {
                storesMap.set(row.store_id, {
                    store_id: row.store_id,
                    store_name: row.store_name,
                    store_address: row.store_address,
                    average_rating: Number(row.average_rating),
                    total_ratings: 0,
                    users: []
                });
            }

            if (row.user_id !== null) {
                const store = storesMap.get(row.store_id);

                store.total_ratings++;

                store.users.push({
                    user_id: row.user_id,
                    name: row.user_name,
                    email: row.user_email,
                    rating: row.submitted_rating,
                    rating_date: row.rating_date
                });
            }
        });

        const stores = Array.from(storesMap.values());

        res.status(200).json({
            success: true,
            total_stores: stores.length,
            stores
        });

    } catch (error) {
        console.error("Owner dashboard error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch owner dashboard"
        });
    }
};

module.exports = {
    getOwnerDashboard
};