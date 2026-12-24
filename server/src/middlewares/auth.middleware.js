import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import AppError from "../utils/AppError.js";

const protect = async (req, res, next) => {
    const authorization = req.headers.authorization;

    if (
        !authorization ||
        !authorization.startsWith("Bearer ")
    ) {
        return next(
            new AppError(
                "Authentication required. Please log in.",
                401
            )
        );
    }

    const token = authorization.split(" ")[1];

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );
    } catch (error) {
        const message =
            error.name === "TokenExpiredError"
                ? "Your session has expired. Please log in again."
                : "Invalid authentication token.";

        return next(new AppError(message, 401));
    }

    if (!Number.isInteger(decoded.id) || decoded.id <= 0) {
        return next(
            new AppError("Invalid authentication token.", 401)
        );
    }

    try {
        const result = await pool.query(
            `SELECT id, name, email, created_at
             FROM users
             WHERE id = $1`,
            [decoded.id]
        );

        if (result.rows.length === 0) {
            return next(
                new AppError("User no longer exists.", 401)
            );
        }

        req.user = result.rows[0];

        next();

    } catch (error) {
        next(error);
    }
};

export default protect;