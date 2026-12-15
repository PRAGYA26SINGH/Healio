


const express = require("express");
const cors = require("cors");

const app = express();

// ==========================================
// IMPORT ROUTES
// ==========================================

const authRoutes = require("./routes/authRoutes");
const medicalProfileRoutes = require("./routes/medicalProfileRoutes");

// Import authentication middleware
const protect = require("./middleware/authMiddleware");


// ==========================================
// GLOBAL MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());


// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================

app.use("/api/auth", authRoutes);


// ==========================================
// 2. MEDICAL PROFILE ROUTES
// ==========================================

app.use("/api/medical-profile", medicalProfileRoutes);


// ==========================================
// 3. PUBLIC TEST ROUTE
// ==========================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Healio Backend!"
    });
});


// ==========================================
// 4. PROTECTED TEST ROUTE
// ==========================================

app.get("/api/auth/protected", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "You have accessed a protected route!",
        user: req.user
    });
});


// ==========================================
// EXPORT APPLICATION
// ==========================================

module.exports = app;
