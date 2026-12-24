
const express = require("express");
const cors = require("cors");

const app = express();

// IMPORT ROUTES
const authRoutes = require("./routes/authRoutes");
const hospitalRoutes = require("./routes/hospitalRoutes");
const patientHospitalRoutes = require("./routes/patientHospitalRoutes");
const patientConsentRoutes = require("./routes/patientConsentRoutes");

const medicalProfileRoutes = require("./routes/medicalProfileRoutes");
const medicalRecordRoutes = require("./routes/medicalRecordRoutes");
const medicationRoutes = require("./routes/medicationRoutes");

const fhirRoutes = require("./routes/fhirRoutes");
const patientFHIRRoutes = require("./routes/patientFHIRRoutes");
const documentReferenceFHIRRoutes = require("./routes/documentReferenceFHIRRoutes");
const conditionFHIRRoutes = require("./routes/conditionFHIRRoutes");
const observationRoutes = require("./routes/observationRoutes");
const diagnosticReportRoutes = require("./routes/diagnosticReportRoutes");

// IMPORT AUTHENTICATION MIDDLEWARE
const protect = require("./middleware/authMiddleware");

// GLOBAL MIDDLEWARE
app.use(cors());
app.use(express.json());

// PATIENT AUTHENTICATION ROUTES
app.use("/api/auth", authRoutes);

// HOSPITAL AUTHENTICATION ROUTES
app.use("/api/hospitals", hospitalRoutes);

// PATIENT-HOSPITAL ASSOCIATION ROUTES
app.use("/api/patient-hospitals", patientHospitalRoutes);

// PATIENT CONSENT MANAGEMENT ROUTES
app.use("/api/patient-consents", patientConsentRoutes);

// MEDICAL PROFILE ROUTES
app.use("/api/medical-profile", medicalProfileRoutes);

// MEDICAL RECORD ROUTES
app.use("/api/medical-records", medicalRecordRoutes);

app.use("/api/medications", medicationRoutes);

app.use("/api/observations", observationRoutes);

// FHIR INTEROPERABILITY ROUTES
app.use("/api/fhir", fhirRoutes);
app.use("/api/fhir/patient", patientFHIRRoutes);
app.use("/api/fhir/documents", documentReferenceFHIRRoutes);
app.use("/api/fhir/conditions", conditionFHIRRoutes);
app.use("/api/diagnostic-reports", diagnosticReportRoutes);

// PUBLIC TEST ROUTE
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Healio Backend!"
    });
});

// PROTECTED TEST ROUTE
app.get("/api/auth/protected", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "You have accessed a protected route!",
        user: req.user
    });
});

// GLOBAL ERROR HANDLER
app.use((err, req, res, next) => {
    console.error("Global error:", err.message);

    if (err.name === "MulterError") {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "File is too large. Maximum allowed size is 10 MB."
            });
        }

        return res.status(400).json({
            success: false,
            message: "File upload failed: " + err.message
        });
    }

    if (err.message && err.message.includes("Only PDF")) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    return res.status(500).json({
        success: false,
        message: "An unexpected server error occurred."
    });
});

module.exports = app;
