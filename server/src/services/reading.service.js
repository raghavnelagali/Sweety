import pool from "../config/db.js";
import AppError from "../utils/AppError.js";

import {
    SLOT_LABELS,
    MAX_DAILY_READINGS
} from "../utils/readingConstants.js";


const READING_FIELDS = `
    id,
    user_id,
    TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
    time_slot,
    glucose_value,
    created_at,
    updated_at
`;


const SLOT_ORDER = `
    CASE time_slot
        WHEN 'morning' THEN 1
        WHEN 'after_breakfast' THEN 2
        WHEN 'after_lunch' THEN 3
        WHEN 'after_dinner' THEN 4
    END
`;


const duplicateSlotError = (timeSlot) => {
    return new AppError(
        `You already have an ${SLOT_LABELS[timeSlot]} reading for this date.`
            .replace("an Morning", "a Morning"),
        409
    );
};


const handleReadingError = (error, timeSlot) => {
    if (
        error.code === "23505" &&
        error.constraint === "uq_user_date_slot"
    ) {
        throw duplicateSlotError(timeSlot);
    }

    throw error;
};

export const createReading = async (
    userId,
    { reading_date, time_slot, glucose_value }
) => {
    const existingReadings = await pool.query(
        `SELECT time_slot
         FROM readings
         WHERE user_id = $1
         AND reading_date = $2`,
        [userId, reading_date]
    );

    // Check maximum readings per day
    if (
        existingReadings.rows.length >= MAX_DAILY_READINGS
    ) {
        throw new AppError(
            "You can add only 4 readings per day.",
            409
        );
    }

    // Check duplicate time slot
    const duplicate = existingReadings.rows.some(
        (reading) => reading.time_slot === time_slot
    );

    if (duplicate) {
        throw duplicateSlotError(time_slot);
    }

    try {
        const result = await pool.query(
            `INSERT INTO readings (
                user_id,
                reading_date,
                time_slot,
                glucose_value
            )
            VALUES ($1, $2, $3, $4)
            RETURNING ${READING_FIELDS}`,
            [
                userId,
                reading_date,
                time_slot,
                glucose_value
            ]
        );

        return result.rows[0];

    } catch (error) {
        handleReadingError(error, time_slot);
    }
};

export const getReadings = async (
    userId,
    date
) => {
    const values = [userId];

    let sql = `
        SELECT ${READING_FIELDS}
        FROM readings
        WHERE user_id = $1
    `;

    if (date) {
        values.push(date);

        sql += ` AND reading_date = $2`;
    }

    sql += `
        ORDER BY reading_date DESC,
        ${SLOT_ORDER} ASC
    `;

    const result = await pool.query(sql, values);

    return result.rows;
};

export const getReadingById = async (
    userId,
    readingId
) => {
    const result = await pool.query(
        `SELECT ${READING_FIELDS}
         FROM readings
         WHERE id = $1
         AND user_id = $2`,
        [readingId, userId]
    );

    if (result.rows.length === 0) {
        throw new AppError(
            "Reading not found.",
            404
        );
    }

    return result.rows[0];
};

export const updateReading = async (
    userId,
    readingId,
    { reading_date, time_slot, glucose_value }
) => {
    // Verify reading ownership
    await getReadingById(userId, readingId);

    // Check other readings for the target date
    const existingReadings = await pool.query(
        `SELECT time_slot
         FROM readings
         WHERE user_id = $1
         AND reading_date = $2
         AND id <> $3`,
        [userId, reading_date, readingId]
    );

    if (
        existingReadings.rows.length >= MAX_DAILY_READINGS
    ) {
        throw new AppError(
            "You can add only 4 readings per day.",
            409
        );
    }

    const duplicate = existingReadings.rows.some(
        (reading) => reading.time_slot === time_slot
    );

    if (duplicate) {
        throw duplicateSlotError(time_slot);
    }

    try {
        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 time_slot = $2,
                 glucose_value = $3
             WHERE id = $4
             AND user_id = $5
             RETURNING ${READING_FIELDS}`,
            [
                reading_date,
                time_slot,
                glucose_value,
                readingId,
                userId
            ]
        );

        if (result.rows.length === 0) {
            throw new AppError(
                "Reading not found.",
                404
            );
        }

        return result.rows[0];

    } catch (error) {
        handleReadingError(error, time_slot);
    }
};

export const deleteReading = async (
    userId,
    readingId
) => {
    const result = await pool.query(
        `DELETE FROM readings
         WHERE id = $1
         AND user_id = $2
         RETURNING id`,
        [readingId, userId]
    );

    if (result.rows.length === 0) {
        throw new AppError(
            "Reading not found.",
            404
        );
    }

    return result.rows[0];
};

export const getPaginatedReadings = async (
    userId,
    date,
    page = 1,
    limit = 20
) => {
    const offset = (page - 1) * limit;

    const values = [userId];

    let whereClause = "WHERE user_id = $1";

    if (date) {
        values.push(date);

        whereClause += ` AND reading_date = $${values.length}`;
    }

    // Count all matching records.

    const countResult = await pool.query(
        `
        SELECT COUNT(*)::INTEGER AS total
        FROM readings
        ${whereClause}
        `,
        values
    );

    const totalRecords = countResult.rows[0].total;

    const totalPages = Math.ceil(
        totalRecords / limit
    );

    // Retrieve only the requested page.

    const paginationValues = [
        ...values,
        limit,
        offset
    ];

    const limitPosition = values.length + 1;
    const offsetPosition = values.length + 2;

    const result = await pool.query(
        `
        SELECT ${READING_FIELDS}
        FROM readings
        ${whereClause}
        ORDER BY
            reading_date DESC,
            ${SLOT_ORDER} ASC,
            id DESC
        LIMIT $${limitPosition}
        OFFSET $${offsetPosition}
        `,
        paginationValues
    );

    return {
        readings: result.rows,

        pagination: {
            currentPage: page,
            limit,
            totalRecords,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage:
                totalPages > 0 && page > 1
        }
    };
};