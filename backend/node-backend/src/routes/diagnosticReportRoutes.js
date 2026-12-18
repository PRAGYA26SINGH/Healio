
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createDiagnosticReport,
    getDiagnosticReports,
    getDiagnosticReportById,
    updateDiagnosticReport,
    syncDiagnosticReport
} = require("../controllers/diagnosticReportController");

// Protect all diagnostic report routes
router.use(protect);

// Create diagnostic report
router.post("/", createDiagnosticReport);

// Get all diagnostic reports
router.get("/", getDiagnosticReports);

// Get a specific diagnostic report
router.get("/:id", getDiagnosticReportById);

// Update diagnostic report
router.put("/:id", updateDiagnosticReport);

// Synchronize diagnostic report with HAPI FHIR
router.post("/:id/sync", syncDiagnosticReport);

module.exports = router;
