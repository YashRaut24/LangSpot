const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const payload = {
        message: err.message || "Internal server error",
    };

    if (err.code) payload.code = err.code;
    if (err.languages) payload.languages = err.languages;

    res.status(statusCode).json(payload);
};

module.exports = errorHandler;