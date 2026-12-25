import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",

        include: ["tests/**/*.test.js"],

        setupFiles: ["./tests/setup.js"],

        pool: "threads",

        maxWorkers: 1,

        fileParallelism: false,

        testTimeout: 15000,

        hookTimeout: 30000
    }
});