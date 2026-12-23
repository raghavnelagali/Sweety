import { readFile } from "node:fs/promises";
import pool from "../src/config/db.js";

const initializeDatabase = async () => {
    let client;

    try {
        const schema = await readFile(
            new URL("./schema.sql", import.meta.url),
            "utf-8"
        );

        client = await pool.connect();

        await client.query("BEGIN");

        await client.query(schema);

        await client.query("COMMIT");

        console.log(
            "Database initialized successfully."
        );

    } catch (error) {
        if (client) {
            await client.query("ROLLBACK");
        }

        console.error(
            "Database initialization failed:",
            error.message
        );

        process.exitCode = 1;

    } finally {
        if (client) {
            client.release();
        }

        await pool.end();
    }
};

initializeDatabase();