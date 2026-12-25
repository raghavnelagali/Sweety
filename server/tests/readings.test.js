import {
    describe,
    it,
    expect,
    beforeEach
} from "vitest";

import request from "supertest";

import app from "../src/app.js";

import {
    getTodayDate
} from "../src/utils/dateUtils.js";

let token;

const sampleReading = {
    reading_date: getTodayDate(),
    time_slot: "morning",
    glucose_value: 110
};

const createReading = (data = {}) => {
    return request(app)
        .post("/api/readings")
        .set("Authorization", `Bearer ${token}`)
        .send({
            ...sampleReading,
            ...data
        });
};

describe("Glucose Readings API", () => {

    beforeEach(async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test Patient",
                email: "test@example.com",
                password: "Sweety@123"
            });

        expect(response.status).toBe(201);

        token = response.body.data.token;
    });

    // ==========================================
    // CREATE AND RETRIEVE READINGS
    // ==========================================

    it("creates a valid glucose reading", async () => {
        const response = await createReading();

        expect(response.status).toBe(201);

        expect(response.body.data.glucose_value)
            .toBe(110);
    });

    it("returns all readings for the user", async () => {
        await createReading();

        const response = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.count).toBe(1);
    });

    it("returns a single reading", async () => {
        const created = await createReading();

        const id = created.body.data.id;

        const response = await request(app)
            .get(`/api/readings/${id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.data.id).toBe(id);
    });

    // ==========================================
    // BUSINESS RULES
    // ==========================================

    it("rejects duplicate time slots", async () => {
        await createReading();

        const response = await createReading();

        expect(response.status).toBe(409);

        expect(response.body.message).toContain(
            "You already have"
        );
    });

    it("rejects a fifth daily reading", async () => {
        const slots = [
            "morning",
            "after_breakfast",
            "after_lunch",
            "after_dinner"
        ];

        for (const slot of slots) {
            const response = await createReading({
                time_slot: slot
            });

            expect(response.status).toBe(201);
        }

        const response = await createReading();

        expect(response.status).toBe(409);

        expect(response.body.message).toBe(
            "You can add only 4 readings per day."
        );
    });

    it.each([39, 601])(
        "rejects out-of-range glucose value %s",
        async (value) => {
            const response = await createReading({
                glucose_value: value
            });

            expect(response.status).toBe(400);

            expect(response.body.message).toBe(
                "Value must be between 40 and 600 mg/dl."
            );
        }
    );

    it.each([40, 600])(
        "accepts boundary glucose value %s",
        async (value) => {
            const response = await createReading({
                glucose_value: value
            });

            expect(response.status).toBe(201);
        }
    );

    it.each([null, ""])(
        "rejects missing glucose value %s",
        async (value) => {
            const response = await createReading({
                glucose_value: value
            });

            expect(response.status).toBe(400);

            expect(response.body.message).toBe(
                "Please enter a glucose value."
            );
        }
    );

    it.each([120.5, "abc", true])(
        "rejects invalid whole number input %s",
        async (value) => {
            const response = await createReading({
                glucose_value: value
            });

            expect(response.status).toBe(400);
        }
    );

    it("rejects future dates", async () => {
        const response = await createReading({
            reading_date: "2099-01-01"
        });

        expect(response.status).toBe(400);

        expect(response.body.message).toBe(
            "Date cannot be in the future."
        );
    });

    it("rejects invalid time slots", async () => {
        const response = await createReading({
            time_slot: "midnight"
        });

        expect(response.status).toBe(400);
    });

    it("rejects invalid calendar dates", async () => {
        const response = await createReading({
            reading_date: "2026-02-30"
        });

        expect(response.status).toBe(400);
    });

    // ==========================================
    // UPDATE AND DELETE READINGS
    // ==========================================

    it("updates an existing reading", async () => {
        const created = await createReading();

        const id = created.body.data.id;

        const response = await request(app)
            .put(`/api/readings/${id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...sampleReading,
                glucose_value: 125
            });

        expect(response.status).toBe(200);

        expect(response.body.data.glucose_value)
            .toBe(125);
    });

    it("rejects updates to an occupied slot", async () => {
        const morning = await createReading();

        await createReading({
            time_slot: "after_lunch"
        });

        const response = await request(app)
            .put(`/api/readings/${morning.body.data.id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...sampleReading,
                time_slot: "after_lunch"
            });

        expect(response.status).toBe(409);
    });

    it("deletes an existing reading", async () => {
        const created = await createReading();

        const id = created.body.data.id;

        const response = await request(app)
            .delete(`/api/readings/${id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        const result = await request(app)
            .get(`/api/readings/${id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(result.status).toBe(404);
    });

    // ==========================================
    // DATE FILTERING
    // ==========================================

    it("filters readings by date", async () => {
        await createReading({
            reading_date: "2026-01-01"
        });

        await createReading({
            reading_date: "2026-01-02"
        });

        const response = await request(app)
            .get("/api/readings?date=2026-01-01")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.count).toBe(1);

        expect(response.body.data[0].reading_date)
            .toBe("2026-01-01");
    });

    // ==========================================
    // AUTHENTICATION AND AUTHORIZATION
    // ==========================================

    it("rejects unauthenticated requests", async () => {
        const response = await request(app)
            .get("/api/readings");

        expect(response.status).toBe(401);
    });

    it("prevents access to another user's readings", async () => {
        const created = await createReading();

        const id = created.body.data.id;

        const secondUser = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Second Patient",
                email: "second@example.com",
                password: "Sweety@456"
            });

        const secondToken = secondUser.body.data.token;

        const authorization = `Bearer ${secondToken}`;

        const list = await request(app)
            .get("/api/readings")
            .set("Authorization", authorization);

        expect(list.body.count).toBe(0);

        const read = await request(app)
            .get(`/api/readings/${id}`)
            .set("Authorization", authorization);

        expect(read.status).toBe(404);

        const update = await request(app)
            .put(`/api/readings/${id}`)
            .set("Authorization", authorization)
            .send({
                ...sampleReading,
                glucose_value: 200
            });

        expect(update.status).toBe(404);

        const remove = await request(app)
            .delete(`/api/readings/${id}`)
            .set("Authorization", authorization);

        expect(remove.status).toBe(404);

        const original = await request(app)
            .get(`/api/readings/${id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(original.status).toBe(200);

        expect(original.body.data.glucose_value)
            .toBe(110);
    });

    // ==========================================
    // CONCURRENT REQUESTS
    // ==========================================

    it("prevents simultaneous duplicate insertions", async () => {
        const responses = await Promise.all([
            createReading(),
            createReading()
        ]);

        const statuses = responses
            .map(response => response.status)
            .sort((a, b) => a - b);

        expect(statuses).toEqual([201, 409]);
    });

    // ==========================================
    // BONUS FEATURE: PAGINATION
    // ==========================================

    it("returns paginated readings in the correct order", async () => {
        const slots = [
            "morning",
            "after_breakfast",
            "after_lunch"
        ];

        for (const slot of slots) {
            const created = await createReading({
                reading_date: "2025-01-10",
                time_slot: slot,
                glucose_value: 120
            });

            expect(created.status).toBe(201);
        }

        const firstPage = await request(app)
            .get("/api/readings?page=1&limit=2")
            .set("Authorization", `Bearer ${token}`);

        expect(firstPage.status).toBe(200);
        expect(firstPage.body.count).toBe(2);
        expect(firstPage.body.data).toHaveLength(2);

        expect(firstPage.body.pagination).toEqual({
            currentPage: 1,
            limit: 2,
            totalRecords: 3,
            totalPages: 2,
            hasNextPage: true,
            hasPreviousPage: false
        });

        expect(
            firstPage.body.data.map(
                reading => reading.time_slot
            )
        ).toEqual([
            "morning",
            "after_breakfast"
        ]);

        const secondPage = await request(app)
            .get("/api/readings?page=2&limit=2")
            .set("Authorization", `Bearer ${token}`);

        expect(secondPage.status).toBe(200);
        expect(secondPage.body.count).toBe(1);
        expect(secondPage.body.data).toHaveLength(1);

        expect(secondPage.body.pagination).toEqual({
            currentPage: 2,
            limit: 2,
            totalRecords: 3,
            totalPages: 2,
            hasNextPage: false,
            hasPreviousPage: true
        });

        expect(secondPage.body.data[0].time_slot)
            .toBe("after_lunch");

        const firstPageIds = firstPage.body.data.map(
            reading => reading.id
        );

        expect(firstPageIds).not.toContain(
            secondPage.body.data[0].id
        );
    });

    it.each([
        "page=0",
        "page=-1",
        "page=1.5",
        "page=abc",
        "limit=0",
        "limit=101"
    ])(
        "rejects invalid pagination parameter %s",
        async (queryString) => {
            const response = await request(app)
                .get(`/api/readings?${queryString}`)
                .set("Authorization", `Bearer ${token}`);

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        }
    );

    it("handles empty paginated readings", async () => {
        const response = await request(app)
            .get("/api/readings?page=1&limit=20")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.count).toBe(0);
        expect(response.body.data).toEqual([]);

        expect(response.body.pagination).toEqual({
            currentPage: 1,
            limit: 20,
            totalRecords: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false
        });
    });

    it("supports date filtering with pagination", async () => {
        const dates = [
            "2025-01-10",
            "2025-01-11"
        ];

        for (const date of dates) {
            const created = await createReading({
                reading_date: date,
                time_slot: "morning",
                glucose_value: 110
            });

            expect(created.status).toBe(201);
        }

        const response = await request(app)
            .get(
                "/api/readings?date=2025-01-10&page=1&limit=5"
            )
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);

        expect(response.body.data[0].reading_date)
            .toBe("2025-01-10");

        expect(response.body.pagination.totalRecords)
            .toBe(1);

        expect(response.body.pagination.totalPages)
            .toBe(1);
    });

    it("uses the default limit when only page is provided", async () => {
        await createReading();

        const response = await request(app)
            .get("/api/readings?page=1")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body.pagination.currentPage)
            .toBe(1);

        expect(response.body.pagination.limit)
            .toBe(20);
    });

    it("uses the default page when only limit is provided", async () => {
        await createReading();

        const response = await request(app)
            .get("/api/readings?limit=5")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body.pagination.currentPage)
            .toBe(1);

        expect(response.body.pagination.limit)
            .toBe(5);
    });

    it("returns an empty array for a page beyond the last page", async () => {
        await createReading();

        const response = await request(app)
            .get("/api/readings?page=999&limit=20")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([]);
        expect(response.body.count).toBe(0);

        expect(response.body.pagination.totalRecords)
            .toBe(1);

        expect(response.body.pagination.totalPages)
            .toBe(1);

        expect(response.body.pagination.hasNextPage)
            .toBe(false);
    });

    it("preserves the original unpaginated response", async () => {
        await createReading();

        const response = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.count).toBe(1);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.pagination).toBeUndefined();
    });

    it("isolates paginated readings between users", async () => {
        const firstReading = await createReading();

        expect(firstReading.status).toBe(201);

        const secondUser = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Second Patient",
                email: "second@example.com",
                password: "Sweety@456"
            });

        expect(secondUser.status).toBe(201);

        const secondToken = secondUser.body.data.token;

        const secondReading = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${secondToken}`)
            .send({
                ...sampleReading,
                glucose_value: 150
            });

        expect(secondReading.status).toBe(201);

        const firstUserResponse = await request(app)
            .get("/api/readings?page=1&limit=20")
            .set("Authorization", `Bearer ${token}`);

        expect(firstUserResponse.status).toBe(200);

        expect(firstUserResponse.body.pagination.totalRecords)
            .toBe(1);

        expect(firstUserResponse.body.data).toHaveLength(1);

        expect(firstUserResponse.body.data[0].id)
            .toBe(firstReading.body.data.id);

        const secondUserResponse = await request(app)
            .get("/api/readings?page=1&limit=20")
            .set("Authorization", `Bearer ${secondToken}`);

        expect(secondUserResponse.status).toBe(200);

        expect(secondUserResponse.body.pagination.totalRecords)
            .toBe(1);

        expect(secondUserResponse.body.data).toHaveLength(1);

        expect(secondUserResponse.body.data[0].id)
            .toBe(secondReading.body.data.id);
    });

    it("rejects unauthenticated pagination requests", async () => {
        const response = await request(app)
            .get("/api/readings?page=1&limit=20");

        expect(response.status).toBe(401);
    });

});
