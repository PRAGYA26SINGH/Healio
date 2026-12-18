const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createMedication,
    getMedications,
    getMedicationById,
    syncMedication
} = require("../controllers/medicationController");

// Protect all medication routes
router.use(protect);

// Create a medication record
router.post("/", createMedication);

// Get all medications belonging to the logged-in patient
router.get("/", getMedications);

// Get a specific medication
router.get("/:id", getMedicationById);

// Synchronize medication with HAPI FHIR
router.post("/:id/sync", syncMedication);

module.exports = router;