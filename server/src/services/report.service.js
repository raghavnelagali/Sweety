
import pool from "../config/db.js";

import {
    getDailyRange,
    getMonthToDateRange,
    getPreviousMonthRange
} from "../utils/dateUtils.js";

import {
    getReadings
} from "./reading.service.js";


// Calculate statistics for a selected period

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


// Generate daily chart data for the previous month

const getMonthlyChartData = async (
    userId,
    startDate,
    endDate
) => {
    const result = await pool.query(
        `WITH calendar AS (
            SELECT
                $2::date + day_offset AS reading_date
            FROM generate_series(
                0,
                $3::date - $2::date
            ) AS days(day_offset)
        ),

        daily_statistics AS (
            SELECT
                reading_date,
                MAX(glucose_value) AS maximum,
                MIN(glucose_value) AS minimum,
                ROUND(AVG(glucose_value), 1) AS average,
                COUNT(*)::INTEGER AS count
            FROM readings
            WHERE user_id = $1
            AND reading_date BETWEEN $2 AND $3
            GROUP BY reading_date
        )

        SELECT
            TO_CHAR(
                calendar.reading_date,
                'YYYY-MM-DD'
            ) AS date,

            daily_statistics.maximum,
            daily_statistics.minimum,
            daily_statistics.average,

            COALESCE(
                daily_statistics.count,
                0
            ) AS count

        FROM calendar

        LEFT JOIN daily_statistics
            ON calendar.reading_date =
               daily_statistics.reading_date

        ORDER BY calendar.reading_date ASC`,

        [
            userId,
            startDate,
            endDate
        ]
    );

    return result.rows.map(row => ({
        date: row.date,

        maximum: row.maximum,

        minimum: row.minimum,

        average: row.average === null
            ? null
            : Number(row.average),

        count: row.count
    }));
};


// Build a consistent report response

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


// Daily report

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
        reading => reading.glucose_value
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


// Month-to-date report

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


// Previous month report with chart data

export const getMonthlyReport = async (
    userId,
    date
) => {
    const range = getPreviousMonthRange(date);

    const [statistics, chartData] = await Promise.all([
        getReportStatistics(
            userId,
            range.startDate,
            range.endDate
        ),

        getMonthlyChartData(
            userId,
            range.startDate,
            range.endDate
        )
    ]);

    return {
        ...buildReport(
            "monthly",
            date,
            range,
            statistics
        ),

        chartData
    };
};
