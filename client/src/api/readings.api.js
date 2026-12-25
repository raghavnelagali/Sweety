import api from "./axios";

export const getReadings = async (
    date,
    pagination
) => {
    const params = {};

    if (date) {
        params.date = date;
    }

    if (pagination) {
        params.page = pagination.page;
        params.limit = pagination.limit;
    }

    const response = await api.get(
        "/readings",
        { params }
    );

    return response.data;
};

export const getReadingById = async (id) => {
    const response = await api.get(`/readings/${id}`);

    return response.data.data;
};

export const createReading = async (data) => {
    const response = await api.post("/readings", data);

    return response.data.data;
};

export const updateReading = async (id, data) => {
    const response = await api.put(
        `/readings/${id}`,
        data
    );

    return response.data.data;
};

export const deleteReading = async (id) => {
    const response = await api.delete(`/readings/${id}`);

    return response.data;
};