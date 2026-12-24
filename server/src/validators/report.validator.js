import { query } from "express-validator";

import {
    isValidDate,
    isFutureDate
} from "../utils/dateUtils.js";


export const reportValidator = [
    query("date")
        .custom((value) => {
            if (!value) {
                throw new Error(
                    "Please select a report date."
                );
            }

            if (
                !isValidDate(value) ||
                value < "0002-01-01"
            ) {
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