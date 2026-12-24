import pool from "../config/db.js";

import {
    getDailyRange,
    getMonthToDateRange,
    getPreviousMonthRange
} from "../utils/dateUtils.js";

import {
    getReadings
} from "./reading.service.js";

const getReportStatistics = async (
    userId,
    startDate,
    endDate
) => {
    const result = await pool.query(
        `SELECT
            MAX(glucose_value) AS maximum,
            MIN(glucose_value) AS minimum,
            ROUND(AVG(glucose_value), 1) AS average,
            COUNT(*)::INTEGER AS count
         FROM readings
         WHERE user_id = $1
         AND reading_date BETWEEN $2 AND $3`,
        [
            userId,
            startDate,
            endDate
        ]
    );

    const stats = result.rows[0];

    return {
        maximum: stats.maximum,
        minimum: stats.minimum,
        average: stats.average === null
            ? null
            : Number(stats.average),
        count: stats.count
    };
};

const buildReport = (
    type,
    selectedDate,
    range,
    statistics
) => {
    const hasReadings = statistics.count > 0;

    return {
        type,
        selectedDate,
        startDate: range.startDate,
        endDate: range.endDate,
        hasReadings,
        statistics,
        message: hasReadings
            ? "Report generated successfully."
            : "No readings found for this period."
    };
};

export const getDailyReport = async (
    userId,
    date
) => {
    const range = getDailyRange(date);

    const readings = await getReadings(
        userId,
        date
    );

    const values = readings.map(
        (reading) => reading.glucose_value
    );

    const count = values.length;

    const statistics = {
        maximum: count
            ? Math.max(...values)
            : null,

        minimum: count
            ? Math.min(...values)
            : null,

        average: count
            ? Number(
                (
                    values.reduce(
                        (sum, value) => sum + value,
                        0
                    ) / count
                ).toFixed(1)
            )
            : null,

        count
    };

    return {
        ...buildReport(
            "daily",
            date,
            range,
            statistics
        ),
        readings
    };
};

export const getMonthToDateReport = async (
    userId,
    date
) => {
    const range = getMonthToDateRange(date);

    const statistics = await getReportStatistics(
        userId,
        range.startDate,
        range.endDate
    );

    return buildReport(
        "month-to-date",
        date,
        range,
        statistics
    );
};

export const getMonthlyReport = async (
    userId,
    date
) => {
    const range = getPreviousMonthRange(date);

    const statistics = await getReportStatistics(
        userId,
        range.startDate,
        range.endDate
    );

    return buildReport(
        "monthly",
        date,
        range,
        statistics
    );
};