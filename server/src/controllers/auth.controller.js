import {
    registerUser,
    loginUser
} from "../services/auth.service.js";


export const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        const result = await registerUser({
            name,
            email,
            password
        });

        res.status(201).json({
            success: true,
            message: "Registration successful.",
            data: result
        });

    } catch (error) {
        next(error);
    }
};


export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const result = await loginUser({
            email,
            password
        });

        res.status(200).json({
            success: true,
            message: "Login successful.",
            data: result
        });

    } catch (error) {
        next(error);
    }
};


export const getMe = (req, res) => {
    res.status(200).json({
        success: true,
        message: "User profile retrieved successfully.",
        data: {
            user: req.user
        }
    });
};