

const express = require("express");
const router = express.Router();

const { checkFHIRConnection } = require("../controllers/fhirController");
const protect = require("../middleware/authMiddleware");

// Check HAPI FHIR connectivity (authenticated users only)
router.get("/health", protect, checkFHIRConnection);

module.exports = router;
