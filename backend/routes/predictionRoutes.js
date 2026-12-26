const express = require("express");
const {predict,getHistory,deletePrediction,clearHistory,getStats,} = require("../controllers/predictionController");

const router = express.Router();

router.post("/predict", predict);
router.get("/history", getHistory);
router.delete("/history/:id", deletePrediction);
router.delete("/history", clearHistory);
router.get("/stats", getStats);

module.exports = router;