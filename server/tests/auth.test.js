import {
    describe,
    it,
    expect
} from "vitest";

import request from "supertest";
import bcrypt from "bcrypt";

import app from "../src/app.js";
import pool from "../src/config/db.js";


const testUser = {
    name: "Test Patient",
    email: "test@example.com",
    password: "Sweety@123"
};


const registerUser = async () => {
    return request(app)
        .post("/api/auth/register")
        .send(testUser);
};


describe("Authentication API", () => {

    it("registers a new user", async () => {
        const response = await registerUser();

        expect(response.status).toBe(201);

        expect(response.body.success).toBe(true);

        expect(response.body.data.user.email)
            .toBe(testUser.email);

        expect(response.body.data.token)
            .toBeDefined();

        expect(response.body.data.user.password_hash)
            .toBeUndefined();
    });


    it("stores a bcrypt-hashed password", async () => {
        await registerUser();

        const result = await pool.query(
            "SELECT password_hash FROM users WHERE email = $1",
            [testUser.email]
        );

        const hash = result.rows[0].password_hash;

        expect(hash).not.toBe(testUser.password);

        expect(
            await bcrypt.compare(testUser.password, hash)
        ).toBe(true);
    });


    it("rejects duplicate email registration", async () => {
        await registerUser();

        const response = await registerUser();

        expect(response.status).toBe(409);
    });


    it("rejects case-insensitive duplicate emails", async () => {
        await registerUser();

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                ...testUser,
                email: "TEST@example.com"
            });

        expect(response.status).toBe(409);
    });


    it("rejects invalid registration input", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "",
                email: "invalid",
                password: "123"
            });

        expect(response.status).toBe(400);

        expect(response.body.errors).toHaveLength(3);
    });


    it("logs in a registered user", async () => {
        await registerUser();

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(response.status).toBe(200);

        expect(response.body.data.token)
            .toBeDefined();
    });


    it("rejects incorrect passwords", async () => {
        await registerUser();

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: testUser.email,
                password: "WrongPassword"
            });

        expect(response.status).toBe(401);
    });


    it("rejects nonexistent users", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "unknown@example.com",
                password: "Sweety@123"
            });

        expect(response.status).toBe(401);
    });


    it("returns the authenticated user profile", async () => {
        const registration = await registerUser();

        const token = registration.body.data.token;

        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body.data.user.email)
            .toBe(testUser.email);
    });


    it("rejects requests without a token", async () => {
        const response = await request(app)
            .get("/api/auth/me");

        expect(response.status).toBe(401);
    });


    it("rejects invalid tokens", async () => {
        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", "Bearer invalid-token");

        expect(response.status).toBe(401);
    });

});