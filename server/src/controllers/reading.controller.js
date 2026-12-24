import {
    createReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading
} from "../services/reading.service.js";


export const create = async (req, res, next) => {
    try {
        const reading = await createReading(
            req.user.id,
            req.body
        );

        res.status(201).json({
            success: true,
            message: "Reading added successfully.",
            data: reading
        });

    } catch (error) {
        next(error);
    }
};


export const getAll = async (req, res, next) => {
    try {
        const readings = await getReadings(
            req.user.id,
            req.query.date
        );

        res.status(200).json({
            success: true,
            message: "Readings retrieved successfully.",
            count: readings.length,
            data: readings
        });

    } catch (error) {
        next(error);
    }
};


export const getOne = async (req, res, next) => {
    try {
        const reading = await getReadingById(
            req.user.id,
            req.params.id
        );

        res.status(200).json({
            success: true,
            message: "Reading retrieved successfully.",
            data: reading
        });

    } catch (error) {
        next(error);
    }
};


export const update = async (req, res, next) => {
    try {
        const reading = await updateReading(
            req.user.id,
            req.params.id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Reading updated successfully.",
            data: reading
        });

    } catch (error) {
        next(error);
    }
};


export const remove = async (req, res, next) => {
    try {
        await deleteReading(
            req.user.id,
            req.params.id
        );

        res.status(200).json({
            success: true,
            message: "Reading deleted successfully."
        });

    } catch (error) {
        next(error);
    }
};