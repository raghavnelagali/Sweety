import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("sweety_token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const url = error.config?.url || "";

        const isAuthRequest =
            url.includes("/auth/login") ||
            url.includes("/auth/register");

        if (status === 401 && !isAuthRequest) {
            localStorage.removeItem("sweety_token");

            window.dispatchEvent(
                new Event("sweety:unauthorized")
            );
        }

        return Promise.reject(error);
    }
);

export default api;