import express from "express";

import {
    create,
    getAll,
    getOne,
    update,
    remove
} from "../controllers/reading.controller.js";

import {
    readingValidator,
    readingIdValidator,
    readingQueryValidator,
    paginationValidator
} from "../validators/reading.validator.js";

import protect from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

const router = express.Router();

// Protect all reading routes
router.use(protect);


router.post(
    "/",
    readingValidator,
    validate,
    create
);


router.get(
    "/",
    readingQueryValidator,
    paginationValidator,
    validate,
    getAll
);


router.get(
    "/:id",
    readingIdValidator,
    validate,
    getOne
);


router.put(
    "/:id",
    readingIdValidator,
    readingValidator,
    validate,
    update
);


router.delete(
    "/:id",
    readingIdValidator,
    validate,
    remove
);


export default router;