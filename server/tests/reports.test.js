import {
    describe,
    it,
    expect,
    beforeEach
} from "vitest";

import request from "supertest";

import app from "../src/app.js";
import pool from "../src/config/db.js";


let token;
let userId;


const getReport = (type, date) => {
    return request(app)
        .get(`/api/reports/${type}`)
        .query({ date })
        .set("Authorization", `Bearer ${token}`);
};


describe("Reports API", () => {

    beforeEach(async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Report Patient",
                email: "reports@example.com",
                password: "Sweety@123"
            });

        expect(response.status).toBe(201);

        token = response.body.data.token;

        userId = response.body.data.user.id;

        await pool.query(
            `INSERT INTO readings (
                user_id,
                reading_date,
                time_slot,
                glucose_value
            )
            VALUES
                ($1, '2026-12-24', 'morning', 110),
                ($1, '2026-12-24', 'after_breakfast', 135),
                ($1, '2026-12-24', 'after_lunch', 145),
                ($1, '2026-12-24', 'after_dinner', 120),

                ($1, '2026-12-10', 'morning', 100),
                ($1, '2026-12-10', 'after_lunch', 140),
                ($1, '2026-12-15', 'morning', 95),
                ($1, '2026-12-15', 'after_dinner', 125),

                ($1, '2026-11-05', 'morning', 90),
                ($1, '2026-11-05', 'after_breakfast', 130),
                ($1, '2026-11-20', 'morning', 105),
                ($1, '2026-11-20', 'after_lunch', 155)`,
            [userId]
        );
    });


    it("calculates daily statistics correctly", async () => {
        const response = await getReport(
            "daily",
            "2026-12-24"
        );

        expect(response.status).toBe(200);

        expect(response.body.data.statistics)
            .toEqual({
                maximum: 145,
                minimum: 110,
                average: 127.5,
                count: 4
            });

        expect(response.body.data.readings)
            .toHaveLength(4);
    });


    it("calculates month-to-date statistics correctly", async () => {
        const response = await getReport(
            "month-to-date",
            "2026-12-24"
        );

        expect(response.status).toBe(200);

        expect(response.body.data.statistics)
            .toEqual({
                maximum: 145,
                minimum: 95,
                average: 121.3,
                count: 8
            });
    });


    it("calculates previous month statistics correctly", async () => {
        const response = await getReport(
            "monthly",
            "2026-12-24"
        );

        expect(response.status).toBe(200);

        expect(response.body.data.startDate)
            .toBe("2026-11-01");

        expect(response.body.data.endDate)
            .toBe("2026-11-30");

        expect(response.body.data.statistics)
            .toEqual({
                maximum: 155,
                minimum: 90,
                average: 120,
                count: 4
            });
    });


    it("excludes readings after the selected date", async () => {
        const response = await getReport(
            "month-to-date",
            "2026-12-12"
        );

        expect(response.body.data.statistics)
            .toEqual({
                maximum: 140,
                minimum: 100,
                average: 120,
                count: 2
            });
    });


    it.each([
        "daily",
        "month-to-date",
        "monthly"
    ])(
        "handles empty %s reports",
        async (type) => {
            const response = await getReport(
                type,
                "2025-01-15"
            );

            expect(response.status).toBe(200);

            expect(response.body.data.hasReadings)
                .toBe(false);

            expect(response.body.data.statistics)
                .toEqual({
                    maximum: null,
                    minimum: null,
                    average: null,
                    count: 0
                });
        }
    );


    it("handles previous month across year boundaries", async () => {
        const response = await getReport(
            "monthly",
            "2026-01-15"
        );

        expect(response.body.data.startDate)
            .toBe("2025-12-01");

        expect(response.body.data.endDate)
            .toBe("2025-12-31");
    });


    it("rejects invalid dates", async () => {
        const response = await getReport(
            "daily",
            "2026-02-30"
        );

        expect(response.status).toBe(400);
    });


    it("rejects future dates", async () => {
        const response = await getReport(
            "daily",
            "2099-01-01"
        );

        expect(response.status).toBe(400);
    });


    it("rejects missing dates", async () => {
        const response = await request(app)
            .get("/api/reports/daily")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);
    });


    it("rejects unauthenticated reports", async () => {
        const response = await request(app)
            .get("/api/reports/daily?date=2026-12-24");

        expect(response.status).toBe(401);
    });


    it("isolates reports between users", async () => {
        const secondUser = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Second Patient",
                email: "second@example.com",
                password: "Sweety@456"
            });

        const secondToken = secondUser.body.data.token;

        for (const type of [
            "daily",
            "month-to-date",
            "monthly"
        ]) {
            const response = await request(app)
                .get(`/api/reports/${type}`)
                .query({
                    date: "2026-12-24",
                    user_id: userId
                })
                .set(
                    "Authorization",
                    `Bearer ${secondToken}`
                );

            expect(response.status).toBe(200);

            expect(response.body.data.statistics.count)
                .toBe(0);

            expect(response.body.data.hasReadings)
                .toBe(false);
        }
    });


    it("returns every date in the previous month", async () => {
        const response = await getReport(
            "monthly",
            "2026-12-24"
        );

        expect(response.status).toBe(200);

        const chartData = response.body.data.chartData;

        expect(chartData).toHaveLength(30);

        expect(chartData[0].date)
            .toBe("2026-11-01");

        expect(chartData[29].date)
            .toBe("2026-11-30");
    });


    it("calculates daily chart statistics correctly", async () => {
        const response = await getReport(
            "monthly",
            "2026-12-24"
        );

        expect(response.status).toBe(200);

        const chartData = response.body.data.chartData;

        const november5 = chartData.find(
            item => item.date === "2026-11-05"
        );

        const november20 = chartData.find(
            item => item.date === "2026-11-20"
        );

        expect(november5).toEqual({
            date: "2026-11-05",
            maximum: 130,
            minimum: 90,
            average: 110,
            count: 2
        });

        expect(november20).toEqual({
            date: "2026-11-20",
            maximum: 155,
            minimum: 105,
            average: 130,
            count: 2
        });
    });


    it("returns null glucose values for missing dates", async () => {
        const response = await getReport(
            "monthly",
            "2026-12-24"
        );

        expect(response.status).toBe(200);

        const missingDate =
            response.body.data.chartData.find(
                item => item.date === "2026-11-06"
            );

        expect(missingDate).toEqual({
            date: "2026-11-06",
            maximum: null,
            minimum: null,
            average: null,
            count: 0
        });
    });


    it("handles monthly chart data without readings", async () => {
        const response = await getReport(
            "monthly",
            "2025-01-15"
        );

        expect(response.status).toBe(200);

        expect(response.body.data.hasReadings)
            .toBe(false);

        const chartData = response.body.data.chartData;

        expect(chartData).toHaveLength(31);

        expect(
            chartData.every(item =>
                item.maximum === null &&
                item.minimum === null &&
                item.average === null &&
                item.count === 0
            )
        ).toBe(true);
    });


    it("handles February in a leap year", async () => {
        const response = await getReport(
            "monthly",
            "2024-03-15"
        );

        expect(response.status).toBe(200);

        const chartData = response.body.data.chartData;

        expect(chartData).toHaveLength(29);

        expect(chartData[28].date)
            .toBe("2024-02-29");
    });


    it("handles February in a non-leap year", async () => {
        const response = await getReport(
            "monthly",
            "2026-03-15"
        );

        expect(response.status).toBe(200);

        const chartData = response.body.data.chartData;

        expect(chartData).toHaveLength(28);

        expect(chartData[27].date)
            .toBe("2026-02-28");
    });


    it("isolates monthly chart data between users", async () => {
        const secondUser = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Second Patient",
                email: "chart@example.com",
                password: "Sweety@456"
            });

        expect(secondUser.status).toBe(201);

        const secondToken =
            secondUser.body.data.token;

        const response = await request(app)
            .get("/api/reports/monthly")
            .query({
                date: "2026-12-24",
                user_id: userId
            })
            .set(
                "Authorization",
                `Bearer ${secondToken}`
            );

        expect(response.status).toBe(200);

        expect(response.body.data.hasReadings)
            .toBe(false);

        expect(
            response.body.data.chartData.every(
                item =>
                    item.count === 0 &&
                    item.maximum === null &&
                    item.minimum === null &&
                    item.average === null
            )
        ).toBe(true);
    });


    it("keeps chart counts consistent with monthly statistics", async () => {
        const response = await getReport(
            "monthly",
            "2026-12-24"
        );

        expect(response.status).toBe(200);

        const { statistics, chartData } =
            response.body.data;

        const totalChartReadings = chartData.reduce(
            (sum, item) => sum + item.count,
            0
        );

        expect(totalChartReadings).toBe(
            statistics.count
        );

        expect(totalChartReadings).toBe(4);
    });

});