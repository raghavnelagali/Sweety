import api from "./axios";

export const getDailyReport = async (date) => {
    const response = await api.get("/reports/daily", {
        params: { date }
    });

    return response.data.data;
};

export const getMonthToDateReport = async (date) => {
    const response = await api.get("/reports/month-to-date", {
        params: { date }
    });

    return response.data.data;
};

export const getMonthlyReport = async (date) => {
    const response = await api.get("/reports/monthly", {
        params: { date }
    });

    return response.data.data;
};

export const getReport = async (type, date) => {
    switch (type) {
        case "daily":
            return getDailyReport(date);

        case "month-to-date":
            return getMonthToDateReport(date);

        case "monthly":
            return getMonthlyReport(date);

        default:
            throw new Error("Invalid report type.");
    }
};