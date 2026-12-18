
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    syncMyConditionsToFHIR
} = require("../controllers/conditionFHIRController");

// Synchronize patient's medical conditions with HAPI FHIR
router.post(
    "/sync",
    protect,
    syncMyConditionsToFHIR
);

module.exports = router;
