const pool = require("../config/db");

// VALIDATE RATING
const validateRating = (rating) => {
    const numericRating = Number(rating);

    return (
        rating !== undefined &&
        rating !== null &&
        rating !== "" &&
        Number.isInteger(numericRating) &&
        numericRating >= 1 &&
        numericRating <= 5
    );
};

// 1. Get all stores with overall rating and current user's rating
const getStores = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name = "", address = "" } = req.query;

        const result = await pool.query(
            `SELECT
                s.id,
                s.name,
                s.address,
                COALESCE(ROUND(AVG(all_ratings.rating)::numeric, 2), 0)
                    AS overall_rating,
                user_rating.rating AS user_rating
             FROM stores s
             LEFT JOIN ratings all_ratings
                ON s.id = all_ratings.store_id
             LEFT JOIN ratings user_rating
                ON s.id = user_rating.store_id
                AND user_rating.user_id = $1
             WHERE s.name ILIKE $2
                AND s.address ILIKE $3
             GROUP BY s.id, user_rating.rating
             ORDER BY s.name ASC`,
            [userId, `%${name}%`, `%${address}%`]
        );

        res.status(200).json({
            success: true,
            count: result.rows.length,
            stores: result.rows
        });

    } catch (error) {
        console.error("Get stores error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch stores"
        });
    }
};


// 2. Submit a rating
const submitRating = async (req, res) => {
    try {
        const userId = req.user.id;
        const { store_id, rating } = req.body;

        if (!validateRating(rating)) {
            return res.status(400).json({
                success: false,
                message: "Rating must be an integer between 1 and 5"
            });
        }

        if (
            store_id === undefined ||
            store_id === null ||
            !Number.isInteger(Number(store_id)) ||
            Number(store_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid Store ID"
            });
        }

        const numericRating = Number(rating);
        const numericStoreId = Number(store_id);

        const result = await pool.query(
            `INSERT INTO ratings (user_id, store_id, rating)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [userId, numericStoreId, numericRating]
        );

        res.status(201).json({
            success: true,
            message: "Rating submitted successfully",
            rating: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "You have already rated this store. Use update instead."
            });
        }

        if (error.code === "23503") {
            return res.status(404).json({
                success: false,
                message: "Store not found"
            });
        }

        console.error("Submit rating error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to submit rating"
        });
    }
};


// 3. Update an existing rating
const updateRating = async (req, res) => {
    try {
        const userId = req.user.id;
        const storeId = req.params.storeId;
        const { rating } = req.body;

        if (!validateRating(rating)) {
            return res.status(400).json({
                success: false,
                message: "Rating must be an integer between 1 and 5"
            });
        }

        if (
            storeId === undefined ||
            storeId === null ||
            !Number.isInteger(Number(storeId)) ||
            Number(storeId) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid Store ID"
            });
        }

        const numericRating = Number(rating);
        const numericStoreId = Number(storeId);

        const result = await pool.query(
            `UPDATE ratings
             SET rating = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE user_id = $2 AND store_id = $3
             RETURNING *`,
            [numericRating, userId, numericStoreId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "You have not submitted a rating for this store"
            });
        }

        res.status(200).json({
            success: true,
            message: "Rating updated successfully",
            rating: result.rows[0]
        });

    } catch (error) {
        console.error("Update rating error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update rating"
        });
    }
};


module.exports = {
    getStores,
    submitRating,
    updateRating
};