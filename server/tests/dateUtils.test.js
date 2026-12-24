import {
    describe,
    it,
    expect
} from "vitest";

import {
    getTodayDate,
    isValidDate,
    isFutureDate,
    getDailyRange,
    getMonthToDateRange,
    getPreviousMonthRange
} from "../src/utils/dateUtils.js";


describe("Date Utilities", () => {

    it("returns today's date in YYYY-MM-DD format", () => {
        expect(getTodayDate()).toMatch(
            /^\d{4}-\d{2}-\d{2}$/
        );
    });

    it("accepts a valid date", () => {
        expect(isValidDate("2026-12-24"))
            .toBe(true);
    });

    it("rejects an invalid calendar date", () => {
        expect(isValidDate("2026-02-30"))
            .toBe(false);
    });

    it("rejects an invalid month", () => {
        expect(isValidDate("2026-13-01"))
            .toBe(false);
    });

    it("rejects an invalid date format", () => {
        expect(isValidDate("24-12-2026"))
            .toBe(false);
    });

    it("accepts a valid leap year date", () => {
        expect(isValidDate("2024-02-29"))
            .toBe(true);
    });

    it("rejects February 29 in a non-leap year", () => {
        expect(isValidDate("2026-02-29"))
            .toBe(false);
    });

    it("rejects non-string input", () => {
        expect(isValidDate(null))
            .toBe(false);
    });

    it("identifies a future date", () => {
        expect(isFutureDate("2099-01-01"))
            .toBe(true);
    });

    it("does not treat today as a future date", () => {
        expect(isFutureDate(getTodayDate()))
            .toBe(false);
    });

    it("returns the correct daily range", () => {
        expect(getDailyRange("2026-12-24"))
            .toEqual({
                startDate: "2026-12-24",
                endDate: "2026-12-24"
            });
    });

    it("returns the correct month-to-date range", () => {
        expect(getMonthToDateRange("2026-12-24"))
            .toEqual({
                startDate: "2026-12-01",
                endDate: "2026-12-24"
            });
    });

    it("returns the entire previous month", () => {
        expect(getPreviousMonthRange("2026-12-24"))
            .toEqual({
                startDate: "2026-11-01",
                endDate: "2026-11-30"
            });
    });

    it("handles year transitions", () => {
        expect(getPreviousMonthRange("2026-01-15"))
            .toEqual({
                startDate: "2025-12-01",
                endDate: "2025-12-31"
            });
    });

    it("handles leap year February", () => {
        expect(getPreviousMonthRange("2024-03-15"))
            .toEqual({
                startDate: "2024-02-01",
                endDate: "2024-02-29"
            });
    });

    it("handles non-leap year February", () => {
        expect(getPreviousMonthRange("2026-03-15"))
            .toEqual({
                startDate: "2026-02-01",
                endDate: "2026-02-28"
            });
    });

});