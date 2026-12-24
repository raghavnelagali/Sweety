import { body } from "express-validator";

export const registerValidator = [
    body("name")
        .isString()
        .withMessage("Name must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Please enter your name.")
        .bail()
        .isLength({ min: 2, max: 100 })
        .withMessage(
            "Name must be between 2 and 100 characters."
        ),

    body("email")
        .isString()
        .withMessage("Email must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Please enter your email.")
        .bail()
        .isEmail()
        .withMessage("Please enter a valid email.")
        .bail()
        .isLength({ max: 255 })
        .withMessage("Email is too long.")
        .toLowerCase(),

    body("password")
        .isString()
        .withMessage("Password must be a string.")
        .bail()
        .notEmpty()
        .withMessage("Please enter your password.")
        .bail()
        .isLength({ min: 8 })
        .withMessage(
            "Password must contain at least 8 characters."
        )
        .bail()
        .custom((value) => {
            if (Buffer.byteLength(value, "utf8") > 72) {
                throw new Error(
                    "Password must not exceed 72 bytes."
                );
            }

            return true;
        })
];

export const loginValidator = [
    body("email")
        .isString()
        .withMessage("Email must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Please enter your email.")
        .bail()
        .isEmail()
        .withMessage("Please enter a valid email.")
        .bail()
        .isLength({ max: 255 })
        .withMessage("Email is too long.")
        .toLowerCase(),

    body("password")
        .isString()
        .withMessage("Password must be a string.")
        .bail()
        .notEmpty()
        .withMessage("Please enter your password.")
        .bail()
        .custom((value) => {
            if (Buffer.byteLength(value, "utf8") > 72) {
                throw new Error("Invalid password length.");
            }

            return true;
        })
];