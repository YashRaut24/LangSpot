const axios = require("axios");

const detectLanguage = async (text) => {
    try {
        const response = await axios.post(
            `${process.env.ML_API_URL}/predict`,
            { text },
            { timeout: 10000 }
        );
        return response.data;
    } catch (error) {
        // Pass FastAPI's 400 validation message through cleanly
        if (error.response) {
            const err = new Error(error.response.data?.detail || "ML service error");
            err.statusCode = error.response.status;
            if (error.response.data?.code) {
                err.code = error.response.data.code;
            }
            if (error.response.data?.languages) {
                err.languages = error.response.data.languages;
            }
            throw err;
        }

        const err = new Error(
            "Could not reach ML service. Make sure FastAPI is running on port 8000."
        );
        err.statusCode = 503;
        throw err;
    }
};

const detectMixedLanguage = async (text) => {
    try {
        const response = await axios.post(
            `${process.env.ML_API_URL}/predict-mixed`,
            { text },
            { timeout: 10000 }
        );
        return response.data;
    } catch (error) {
        if (error.response) {
            const err = new Error(error.response.data?.detail || "Unable to analyze text");
            err.statusCode = error.response.status;
            throw err;
        }

        const err = new Error("Language detection is temporarily unavailable.");
        err.statusCode = 503;
        throw err;
    }
};

const detectBatchLanguages = async (lines) => {
    try {
        const response = await axios.post(
            `${process.env.ML_API_URL}/predict-batch`,
            { lines },
            { timeout: 15000 }
        );
        return response.data;
    } catch (error) {
        if (error.response) {
            const err = new Error(error.response.data?.detail || "Unable to analyze lines");
            err.statusCode = error.response.status;
            throw err;
        }

        const err = new Error("Language detection is temporarily unavailable.");
        err.statusCode = 503;
        throw err;
    }
};

module.exports = { detectLanguage, detectMixedLanguage, detectBatchLanguages };

