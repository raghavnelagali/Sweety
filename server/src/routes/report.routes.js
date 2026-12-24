import express from "express";

import {
    dailyReport,
    monthToDateReport,
    monthlyReport
} from "../controllers/report.controller.js";

import {
    reportValidator
} from "../validators/report.validator.js";

import protect from "../middlewares/auth.middleware.js";

import validate from "../middlewares/validate.middleware.js";


const router = express.Router();

router.use(protect);


router.get(
    "/daily",
    reportValidator,
    validate,
    dailyReport
);


router.get(
    "/month-to-date",
    reportValidator,
    validate,
    monthToDateReport
);


router.get(
    "/monthly",
    reportValidator,
    validate,
    monthlyReport
);


export default router;