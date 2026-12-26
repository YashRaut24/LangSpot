const mongoose = require("mongoose");

const probabilitySchema = new mongoose.Schema(
    {
        language: { type: String, required: true },
        probability: { type: Number, required: true },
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
    },
    { timestamps: true }
);

module.exports = mongoose.model("Prediction", predictionSchema);