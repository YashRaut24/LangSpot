const express = require("express");
const { predict, predictMixed, predictBatch, getHistory, deletePrediction, clearHistory, getStats, submitFeedback, exportFeedbackCsv, toggleStar, updateTags } = require("../controllers/predictionController");

const router = express.Router();

router.post("/predict", predict);
router.get("/history", getHistory);
router.delete("/history/:id", deletePrediction);
router.delete("/history", clearHistory);
router.get("/stats", getStats);
router.post("/predict-mixed", predictMixed);
router.patch("/history/:id/feedback", submitFeedback);
router.get("/feedback/export", exportFeedbackCsv);
router.post("/predict-batch", predictBatch);
router.patch("/history/:id/star", toggleStar);
router.patch("/history/:id/tags", updateTags);

module.exports = router;