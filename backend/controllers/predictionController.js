const mongoose = require("mongoose");
const Prediction = require("../models/Prediction");
const { detectLanguage, detectMixedLanguage, detectBatchLanguages } = require("../services/mlService");

const SUPPORTED_LANGUAGES = [
    "English",
    "French",
    "Spanish",
    "Portuguese",
    "Italian",
    "Swedish",
    "Dutch",
    "Turkish",
    "German",
    "Danish",
];

// POST /api/predict
const predict = async (req, res, next) => {
    try {
        const { text, save = true } = req.body;

        if (!text || typeof text !== "string" || !text.trim()) {
            return res.status(400).json({ message: "Please enter some text." });
        }

        const trimmedText = text.trim();
        const mlResult = await detectLanguage(trimmedText);

        const payload = {
            text: trimmedText,
            cleanedText: mlResult.cleaned_text,
            predictedLanguage: mlResult.language,
            confidence: mlResult.confidence,
            topProbabilities: mlResult.probabilities,
            clueWords: mlResult.clue_words || [],
        };

        // Live "Spot as you type" preview skips MongoDB so History stays clean
        if (!save) {
            return res.json(payload);
        }

        const saved = await Prediction.create(payload);
        res.status(201).json(saved);
    } catch (error) {
        next(error);
    }
};

// GET /api/history?language=French&search=hello&starred=true&tag=quote
const getHistory = async (req, res, next) => {
    try {
        const { language, search, starred, tag } = req.query;
        const filter = {};

        if (language && language !== "All") {
            filter.predictedLanguage = language;
        }

        if (starred === "true") {
            filter.isStarred = true;
        }

        if (tag && tag.trim()) {
            filter.tags = tag.trim().toLowerCase();
        }

        if (search && search.trim()) {
            const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.text = { $regex: safeSearch, $options: "i" };
        }

        const history = await Prediction.find(filter).sort({
            isStarred: -1,
            createdAt: -1,
        });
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
        const [
            totalDetections,
            breakdown,
            avgResult,
            totalRated,
            totalCorrect,
            totalCorrections,
        ] = await Promise.all([
            Prediction.countDocuments(),
            Prediction.aggregate([
                { $group: { _id: "$predictedLanguage", count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $project: { _id: 0, language: "$_id", count: 1 } },
            ]),
            Prediction.aggregate([
                { $group: { _id: null, avgConfidence: { $avg: "$confidence" } } },
            ]),
            Prediction.countDocuments({ isCorrect: { $ne: null } }),
            Prediction.countDocuments({ isCorrect: true }),
            Prediction.countDocuments({ isCorrect: false, correctedLanguage: { $ne: null } }),
        ]);

        const communityAccuracy =
            totalRated > 0 ? Number(((totalCorrect / totalRated) * 100).toFixed(1)) : null;
        const averageConfidence =
            avgResult.length > 0 ? Number(avgResult[0].avgConfidence.toFixed(2)) : 0;

        res.json({
            totalDetections,
            mostDetectedLanguage: breakdown[0]?.language || null,
            averageConfidence,
            languageBreakdown: breakdown,
            totalRated,
            totalCorrections,
            communityAccuracy,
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

// PATCH /api/history/:id/feedback
const submitFeedback = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { isCorrect, correctedLanguage } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid check ID." });
        }

        if (typeof isCorrect !== "boolean") {
            return res.status(400).json({ message: "Please choose Yes or Wrong language." });
        }

        if (!isCorrect && !SUPPORTED_LANGUAGES.includes(correctedLanguage)) {
            return res.status(400).json({ message: "Please select a valid language." });
        }

        const updated = await Prediction.findByIdAndUpdate(
            id,
            {
                isCorrect,
                correctedLanguage: isCorrect ? null : correctedLanguage,
                feedbackAt: new Date(),
            },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Check not found." });
        }

        res.json(updated);
    } catch (error) {
        next(error);
    }
};

// GET /api/feedback/export
const exportFeedbackCsv = async (req, res, next) => {
    try {
        const corrections = await Prediction.find({
            isCorrect: false,
            correctedLanguage: { $ne: null },
        })
            .select("text correctedLanguage -_id")
            .sort({ feedbackAt: -1 });

        const escapeCsv = (value) =>
            `"${String(value).replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;

        const lines = ["Text,Language"];
        for (const row of corrections) {
            lines.push(`${escapeCsv(row.text)},${escapeCsv(row.correctedLanguage)}`);
        }

        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader(
            "Content-Disposition",
            'attachment; filename="langspot_corrections.csv"'
        );
        res.send(lines.join("\n"));
    } catch (error) {
        next(error);
    }
};

// POST /api/predict-batch
const predictBatch = async (req, res, next) => {
    try {
        const { lines } = req.body;

        if (!Array.isArray(lines) || lines.length === 0) {
            return res.status(400).json({ message: "Please paste at least one line." });
        }

        const cleanedLines = lines
            .filter((line) => typeof line === "string")
            .map((line) => line.trim())
            .filter(Boolean);

        if (cleanedLines.length === 0) {
            return res.status(400).json({ message: "Please paste at least one line." });
        }

        const result = await detectBatchLanguages(cleanedLines);
        res.json(result);
    } catch (error) {
        next(error);
    }
};

// PATCH /api/history/:id/star
const toggleStar = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid check ID." });
        }

        const item = await Prediction.findById(id);
        if (!item) {
            return res.status(404).json({ message: "Check not found." });
        }

        item.isStarred = !item.isStarred;
        await item.save();

        res.json(item);
    } catch (error) {
        next(error);
    }
};

// PATCH /api/history/:id/tags
const updateTags = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { tags } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid check ID." });
        }

        if (!Array.isArray(tags)) {
            return res.status(400).json({ message: "Tags must be a list." });
        }

        const cleanedTags = [
            ...new Set(
                tags
                    .filter((t) => typeof t === "string")
                    .map((t) => t.trim().toLowerCase().slice(0, 20))
                    .filter(Boolean)
            ),
        ].slice(0, 5);

        const updated = await Prediction.findByIdAndUpdate(
            id,
            { tags: cleanedTags },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Check not found." });
        }

        res.json(updated);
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
    predictMixed,
    submitFeedback,
    exportFeedbackCsv,
    predictBatch,
    toggleStar,
    updateTags,
};