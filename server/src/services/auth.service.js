import bcrypt from "bcrypt";
import pool from "../config/db.js";
import AppError from "../utils/AppError.js";
import generateToken from "../utils/generateToken.js";

export const registerUser = async ({
    name,
    email,
    password
}) => {
    // Check whether the email already exists
    const existingUser = await pool.query(
        "SELECT id FROM users WHERE email = $1",
        [email]
    );

    if (existingUser.rows.length > 0) {
        throw new AppError(
            "An account with this email already exists.",
            409
        );
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, 12);

    try {
        // Insert the user into PostgreSQL
        const result = await pool.query(
            `INSERT INTO users (
                name,
                email,
                password_hash
            )
            VALUES ($1, $2, $3)
            RETURNING id, name, email, created_at`,
            [name, email, passwordHash]
        );

        const user = result.rows[0];

        const token = generateToken(user.id);

        return { user, token };

    } catch (error) {
        // Handle simultaneous duplicate registrations
        if (
            error.code === "23505" &&
            error.constraint === "users_email_key"
        ) {
            throw new AppError(
                "An account with this email already exists.",
                409
            );
        }

        throw error;
    }
};


export const loginUser = async ({ email, password }) => {
    // Find the registered user
    const result = await pool.query(
        `SELECT id, name, email, password_hash, created_at
         FROM users
         WHERE email = $1`,
        [email]
    );

    const user = result.rows[0];

    if (!user) {
        throw new AppError(
            "Invalid email or password.",
            401
        );
    }

    // Verify the password
    const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!isPasswordValid) {
        throw new AppError(
            "Invalid email or password.",
            401
        );
    }

    // Remove password hash from response
    const { password_hash, ...safeUser } = user;

    const token = generateToken(user.id);

    return {
        user: safeUser,
        token
    };
};


export const getUserById = async (userId) => {
    const result = await pool.query(
        `SELECT id, name, email, created_at
         FROM users
         WHERE id = $1`,
        [userId]
    );

    if (result.rows.length === 0) {
        throw new AppError("User not found.", 404);
    }

    return result.rows[0];
};