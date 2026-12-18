
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    syncMyMedicalRecordToFHIR
} = require("../controllers/documentReferenceFHIRController");

// Synchronize a specific medical record with HAPI FHIR
router.post(
    "/:recordId/sync",
    protect,
    syncMyMedicalRecordToFHIR
);

module.exports = router;
