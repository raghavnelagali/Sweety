import {
    getDailyReport,
    getMonthToDateReport,
    getMonthlyReport
} from "../services/report.service.js";


export const dailyReport = async (
    req,
    res,
    next
) => {
    try {
        const report = await getDailyReport(
            req.user.id,
            req.query.date
        );

        res.status(200).json({
            success: true,
            message: report.message,
            data: report
        });

    } catch (error) {
        next(error);
    }
};


export const monthToDateReport = async (
    req,
    res,
    next
) => {
    try {
        const report = await getMonthToDateReport(
            req.user.id,
            req.query.date
        );

        res.status(200).json({
            success: true,
            message: report.message,
            data: report
        });

    } catch (error) {
        next(error);
    }
};


export const monthlyReport = async (
    req,
    res,
    next
) => {
    try {
        const report = await getMonthlyReport(
            req.user.id,
            req.query.date
        );

        res.status(200).json({
            success: true,
            message: report.message,
            data: report
        });

    } catch (error) {
        next(error);
    }
};