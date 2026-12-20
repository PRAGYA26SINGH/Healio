
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/authMiddleware");

const {
    createPatientAssociation,
    getHospitalPatients
} = require("../controllers/patientHospitalController");

// All routes require hospital authentication
router.use(protect, authorizeRoles("hospital"));

// Associate a patient with the authenticated hospital
router.post("/associate", createPatientAssociation);

// Get patients associated with the authenticated hospital
router.get("/patients", getHospitalPatients);

module.exports = router;
