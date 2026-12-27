const express = require("express");
const  {predict, predictMixed,getHistory ,deletePrediction ,clearHistory ,getStats ,} = require("../controllers/predictionController");

const router = express.Router();

router.post("/predict", predict);
router.get("/history", getHistory);
router.delete("/history/:id", deletePrediction);
router.delete("/history", clearHistory);
router.get("/stats", getStats);
router.post("/predict-mixed", predictMixed);

module.exports = router;