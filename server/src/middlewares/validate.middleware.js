import { validationResult } from "express-validator";

const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const formattedErrors = errors
            .array({ onlyFirstError: true })
            .map((error) => ({
                field: error.path,
                message: error.msg
            }));

        return res.status(400).json({
            success: false,
            message: formattedErrors[0].message,
            errors: formattedErrors
        });
    }

    next();
};

export default validate;