
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createObservation,
    getObservations,
    getObservationById,
    syncObservation
} = require("../controllers/observationController");

// All observation routes require authentication
router.use(protect);

// Create a new observation
router.post("/", createObservation);

// Get all observations of logged-in patient
router.get("/", getObservations);

// Get one observation
router.get("/:id", getObservationById);

// Synchronize observation with HAPI FHIR
router.post("/:id/sync", syncObservation);

module.exports = router;
