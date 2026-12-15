
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createMedicalProfile,
    getMedicalProfile,
    updateMedicalProfile,
    deleteMedicalProfile
} = require("../controllers/medicalProfileController");

// CREATE medical profile
router.post("/", protect, createMedicalProfile);

// GET medical profile
router.get("/", protect, getMedicalProfile);

// UPDATE medical profile
router.put("/", protect, updateMedicalProfile);

// DELETE medical profile
router.delete("/", protect, deleteMedicalProfile);

module.exports = router;
