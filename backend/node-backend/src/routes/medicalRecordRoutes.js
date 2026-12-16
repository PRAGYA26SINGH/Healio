
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
    uploadMedicalRecord,
    getMedicalRecords,
    updateMedicalRecord,
    deleteMedicalRecord,
    viewMedicalRecord,
    downloadMedicalRecord
} = require("../controllers/medicalRecordController");

// Upload medical record
router.post(
    "/",
    protect,
    upload.single("medicalDocument"),
    uploadMedicalRecord
);

// Get all medical records
router.get(
    "/",
    protect,
    getMedicalRecords
);

// Update medical record metadata
router.put(
    "/:recordId",
    protect,
    updateMedicalRecord
);

// Delete medical record
router.delete(
    "/:recordId",
    protect,
    deleteMedicalRecord
);

// View a specific medical document
router.get(
    "/:recordId/view",
    protect,
    viewMedicalRecord
);

// Download a specific medical document
router.get(
    "/:recordId/download",
    protect,
    downloadMedicalRecord
);

module.exports = router;
