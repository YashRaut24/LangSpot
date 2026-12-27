const mongoose = require("mongoose");
const Prediction = require("../models/Prediction");
const { detectLanguage,detectMixedLanguage } = require("../services/mlService");

// POST /api/predict
const predict = async (req, res, next) => {
    try {
        const { text } = req.body;

        if (!text || typeof text !== "string" || !text.trim()) {
            return res.status(400).json({ message: "Please enter some text." });
        }

        const mlResult = await detectLanguage(text.trim());

        const saved = await Prediction.create({
            text: text.trim(),
            cleanedText: mlResult.cleaned_text,
            predictedLanguage: mlResult.language,
            confidence: mlResult.confidence,
            topProbabilities: mlResult.probabilities,
            clueWords: mlResult.clue_words || [],
        });

        res.status(201).json(saved);
    } catch (error) {
        next(error);
    }
};

// GET /api/history?language=French&search=hello
const getHistory = async (req, res, next) => {
    try {
        const { language, search } = req.query;
        const filter = {};

        if (language && language !== "All") {
            filter.predictedLanguage = language;
        }

        if (search && search.trim()) {
            const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.text = { $regex: safeSearch, $options: "i" };
        }

        const history = await Prediction.find(filter).sort({ createdAt: -1 });
        res.json(history);
    } catch (error) {
        next(error);
    }
};

// DELETE /api/history/:id
const deletePrediction = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid prediction ID." });
        }

        const deleted = await Prediction.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({ message: "Prediction not found." });
        }

        res.json({ message: "Prediction deleted.", id });
    } catch (error) {
        next(error);
    }
};

// DELETE /api/history
const clearHistory = async (req, res, next) => {
    try {
        await Prediction.deleteMany({});
        res.json({ message: "All history cleared." });
    } catch (error) {
        next(error);
    }
};

// GET /api/stats
const getStats = async (req, res, next) => {
    try {
        const [totalDetections, breakdown, avgResult] = await Promise.all([
            Prediction.countDocuments(),
            Prediction.aggregate([
                { $group: { _id: "$predictedLanguage", count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $project: { _id: 0, language: "$_id", count: 1 } },
            ]),
            Prediction.aggregate([
                { $group: { _id: null, avgConfidence: { $avg: "$confidence" } } },
            ]),
        ]);

        const averageConfidence =
            avgResult.length > 0 ? Number(avgResult[0].avgConfidence.toFixed(2)) : 0;

        res.json({
            totalDetections,
            mostDetectedLanguage: breakdown[0]?.language || null,
            averageConfidence,
            languageBreakdown: breakdown,
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/predict-mixed
const predictMixed = async (req, res, next) => {
    try {
        const { text } = req.body;

        if (!text || typeof text !== "string" || !text.trim()) {
            return res.status(400).json({ message: "Please enter some text." });
        }

        const result = await detectMixedLanguage(text.trim());
        res.json(result);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    predict,
    getHistory,
    deletePrediction,
    clearHistory,
    getStats,
    predictMixed
};