const mongoose = require("mongoose");

const probabilitySchema = new mongoose.Schema(
    {
        language: { type: String, required: true },
        probability: { type: Number, required: true },
    },
    { _id: false }
);

const clueWordSchema = new mongoose.Schema(
    {
        word: { type: String, required: true },
        strength: { type: Number, required: true },
    },
    { _id: false }
);

const predictionSchema = new mongoose.Schema(
    {
        text: { type: String, required: true, trim: true },
        cleanedText: { type: String, required: true },
        predictedLanguage: { type: String, required: true },
        confidence: { type: Number, required: true },
        topProbabilities: [probabilitySchema],
        clueWords: { type: [clueWordSchema], default: [] },
        isCorrect: { type: Boolean, default: null },
        correctedLanguage: { type: String, default: null },
        feedbackAt: { type: Date, default: null },
        isStarred: { type: Boolean, default: false },
        tags: { type: [String], default: [] },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Prediction", predictionSchema);