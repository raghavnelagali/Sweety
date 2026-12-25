import { body, param, query } from "express-validator";

import {
    TIME_SLOTS,
    MIN_GLUCOSE_VALUE,
    MAX_GLUCOSE_VALUE
} from "../utils/readingConstants.js";

import {
    isValidDate,
    isFutureDate
} from "../utils/dateUtils.js";


export const readingValidator = [
    body("reading_date")
        .custom((value) => {
            if (!value) {
                throw new Error("Please select a date.");
            }

            if (!isValidDate(value)) {
                throw new Error(
                    "Please enter a valid date in YYYY-MM-DD format."
                );
            }

            if (isFutureDate(value)) {
                throw new Error(
                    "Date cannot be in the future."
                );
            }

            return true;
        }),

    body("time_slot")
        .isString()
        .withMessage("Please select a time slot.")
        .bail()
        .isIn(TIME_SLOTS)
        .withMessage("Please select a valid time slot."),

    body("glucose_value")
        .custom((value) => {
            if (
                value === undefined ||
                value === null ||
                value === "" ||
                (
                    typeof value === "string" &&
                    value.trim() === ""
                )
            ) {
                throw new Error(
                    "Please enter a glucose value."
                );
            }

            const isNumericInput =
                typeof value === "number" ||
                (
                    typeof value === "string" &&
                    /^\d+$/.test(value)
                );

            if (!isNumericInput) {
                throw new Error(
                    "Glucose value must be a whole number."
                );
            }

            const numericValue = Number(value);

            if (!Number.isInteger(numericValue)) {
                throw new Error(
                    "Glucose value must be a whole number."
                );
            }

            if (
                numericValue < MIN_GLUCOSE_VALUE ||
                numericValue > MAX_GLUCOSE_VALUE
            ) {
                throw new Error(
                    "Value must be between 40 and 600 mg/dl."
                );
            }

            return true;
        })
        .bail()
        .toInt()
];


export const readingIdValidator = [
    param("id")
        .isInt({
            min: 1,
            max: 2147483647
        })
        .withMessage("Invalid reading ID.")
        .bail()
        .toInt()
];


export const readingQueryValidator = [
    query("date")
        .optional()
        .custom((value) => {
            if (!isValidDate(value)) {
                throw new Error(
                    "Please enter a valid date in YYYY-MM-DD format."
                );
            }

            if (isFutureDate(value)) {
                throw new Error(
                    "Date cannot be in the future."
                );
            }

            return true;
        })
];

export const paginationValidator = [
    query("page")
        .optional()
        .isInt({
            min: 1,
            max: 2147483647
        })
        .withMessage(
            "Page must be a positive integer."
        )
        .toInt(),

    query("limit")
        .optional()
        .isInt({
            min: 1,
            max: 100
        })
        .withMessage(
            "Limit must be between 1 and 100."
        )
        .toInt()
];