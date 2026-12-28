require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const predictionRoutes = require("./routes/predictionRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/", (req, res) => {
    res.json({ status: "ok", service: "LangSpot Backend API" });
});

// Routes
app.use("/api", predictionRoutes);

// Error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});