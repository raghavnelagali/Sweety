import bcrypt from "bcrypt";

import pool from "../src/config/db.js";
import { getTodayDate } from "../src/utils/dateUtils.js";

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "Sweety@123";

const seedDatabase = async () => {
    let client;

    try {
        if (process.env.NODE_ENV !== "development") {
            throw new Error(
                "Seeding is allowed only in development."
            );
        }

        client = await pool.connect();

        await client.query("BEGIN");

        const passwordHash = await bcrypt.hash(
            DEMO_PASSWORD,
            12
        );

        const userResult = await client.query(
            `
            INSERT INTO users (
                name,
                email,
                password_hash
            )
            VALUES ($1, $2, $3)
            ON CONFLICT (email) DO NOTHING
            RETURNING id
            `,
            [
                "Demo Patient",
                DEMO_EMAIL,
                passwordHash
            ]
        );

        if (userResult.rows.length === 0) {
            await client.query("ROLLBACK");

            console.log(
                "Demo user already exists. No data changed."
            );

            return;
        }

        const userId = userResult.rows[0].id;
        const today = getTodayDate();

        const readings = [
            [0, "morning", 110],
            [0, "after_breakfast", 135],
            [0, "after_lunch", 145],
            [0, "after_dinner", 120],

            [1, "morning", 105],
            [1, "after_breakfast", 128],
            [1, "after_lunch", 142],
            [1, "after_dinner", 118],

            [2, "morning", 98],
            [2, "after_breakfast", 125],
            [2, "after_lunch", 138],
            [2, "after_dinner", 115],

            [5, "morning", 102],
            [5, "after_lunch", 140],

            [7, "morning", 108],
            [7, "after_dinner", 122]
        ];

        for (const [daysAgo, slot, value] of readings) {
            await client.query(
                `
                INSERT INTO readings (
                    user_id,
                    reading_date,
                    time_slot,
                    glucose_value
                )
                VALUES ($1, $2::date - $3::integer, $4, $5)
                ON CONFLICT (
                    user_id,
                    reading_date,
                    time_slot
                ) DO NOTHING
                `,
                [userId, today, daysAgo, slot, value]
            );
        }

        // Add readings specifically for the previous month.

        const previousMonthReadings = [
            [0, "morning", 95],
            [0, "after_breakfast", 130],
            [4, "morning", 105],
            [4, "after_lunch", 155],
            [9, "morning", 100],
            [9, "after_dinner", 125]
        ];

        for (const [dayOffset, slot, value] of previousMonthReadings) {
            await client.query(
                `
                INSERT INTO readings (
                    user_id,
                    reading_date,
                    time_slot,
                    glucose_value
                )
                VALUES (
                    $1,
                    (
                        DATE_TRUNC('month', $2::date)
                        - INTERVAL '1 month'
                    )::date + $3::integer,
                    $4,
                    $5
                )
                ON CONFLICT (
                    user_id,
                    reading_date,
                    time_slot
                ) DO NOTHING
                `,
                [userId, today, dayOffset, slot, value]
            );
        }

        await client.query("COMMIT");

        console.log("Database seeded successfully.");
        console.log(`Demo email: ${DEMO_EMAIL}`);
        console.log(`Demo password: ${DEMO_PASSWORD}`);

    } catch (error) {
        if (client) {
            await client.query("ROLLBACK");
        }

        console.error("Seeding failed:", error.message);

        process.exitCode = 1;

    } finally {
        if (client) {
            client.release();
        }

        await pool.end();
    }
};

seedDatabase();