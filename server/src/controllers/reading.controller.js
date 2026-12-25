import {
    createReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading,
    getPaginatedReadings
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
        const { date, page, limit } = req.query;

        // Preserve the original API behavior when
        // pagination parameters are not provided.

        if (page === undefined && limit === undefined) {
            const readings = await getReadings(
                req.user.id,
                date
            );

            return res.status(200).json({
                success: true,
                message: "Readings retrieved successfully.",
                count: readings.length,
                data: readings
            });
        }

        const result = await getPaginatedReadings(
            req.user.id,
            date,
            Number(page ?? 1),
            Number(limit ?? 20)
        );

        return res.status(200).json({
            success: true,
            message: "Readings retrieved successfully.",
            count: result.readings.length,
            data: result.readings,
            pagination: result.pagination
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