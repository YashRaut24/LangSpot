import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api",
    headers: {
        "Content-Type": "application/json",
    },
});

export const predictLanguage = async (text) => {
    const { data } = await api.post("/predict", { text });
    return data;
};

export const fetchHistory = async (params = {}) => {
    const { data } = await api.get("/history", { params });
    return data;
};

export const deleteHistoryItem = async (id) => {
    const { data } = await api.delete(`/history/${id}`);
    return data;
};

export const clearAllHistory = async () => {
    const { data } = await api.delete("/history");
    return data;
};

export const fetchStats = async () => {
    const { data } = await api.get("/stats");
    return data;
};

export const predictMixedLanguage = async (text) => {
    const { data } = await api.post("/predict-mixed", { text });
    return data;
};

export default api;