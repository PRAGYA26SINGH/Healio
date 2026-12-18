const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    syncMyPatientToFHIR
} = require("../controllers/patientFHIRController");

// Synchronize logged-in patient's data with HAPI FHIR
router.post("/sync", protect, syncMyPatientToFHIR);

module.exports = router;