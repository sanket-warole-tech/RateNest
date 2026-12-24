const { body, validationResult } = require("express-validator");

const signupValidation = [
    body("name")
        .trim()
        .isLength({ min: 20, max: 60 })
        .withMessage("Name must be between 20 and 60 characters"),

    body("email")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email"),

    body("address")
        .trim()
        .notEmpty()
        .withMessage("Address is required")
        .isLength({ max: 400 })
        .withMessage("Address cannot exceed 400 characters"),

    body("password")
        .isLength({ min: 8, max: 16 })
        .withMessage("Password must be 8–16 characters")
        .matches(/[A-Z]/)
        .withMessage("Password must contain an uppercase letter")
        .matches(/[^A-Za-z0-9]/)
        .withMessage("Password must contain a special character")
];

const loginValidation = [
    body("email").trim().isEmail().withMessage("Invalid email"),
    body("password").notEmpty().withMessage("Password is required")
];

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

module.exports = {
    signupValidation,
    loginValidation,
    validate
};