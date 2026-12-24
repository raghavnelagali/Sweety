import dotenv from "dotenv";

import {
    beforeAll,
    beforeEach,
    afterAll
} from "vitest";

import { readFile } from "node:fs/promises";

dotenv.config({
    path: ".env.test",
    override: true
});

// Safety check before importing the database pool
if (
    process.env.NODE_ENV !== "test" ||
    process.env.DB_NAME !== "sweety_test_db"
) {
    throw new Error(
        "Tests must use the sweety_test_db database."
    );
}

const { default: pool } = await import(
    "../src/config/db.js"
);

beforeAll(async () => {
    const result = await pool.query(
        "SELECT current_database() AS database"
    );

    if (
        result.rows[0].database !== "sweety_test_db"
    ) {
        throw new Error(
            "Unsafe database connection detected."
        );
    }

    const schema = await readFile(
        new URL(
            "../database/schema.sql",
            import.meta.url
        ),
        "utf-8"
    );

    await pool.query(schema);
});

beforeEach(async () => {
    await pool.query(
        "TRUNCATE TABLE readings, users RESTART IDENTITY CASCADE"
    );
});

afterAll(async () => {
    await pool.end();
});