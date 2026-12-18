
const DiagnosticReport = require("../models/DiagnosticReport");
const Observation = require("../models/Observation");
const MedicalRecord = require("../models/MedicalRecord");

const {
    syncDiagnosticReportToFHIR
} = require("../services/diagnosticReportFHIRService");

// Allowed report categories
const allowedCategories = [
    "laboratory",
    "radiology",
    "pathology",
    "other"
];

const allowedStatuses = [
    "registered",
    "partial",
    "preliminary",
    "final",
    "amended",
    "corrected",
    "cancelled",
    "entered-in-error",
    "unknown"
];

// Validate diagnostic report data
const validateDiagnosticReport = (data) => {
    const {
        reportName,
        category,
        status,
        conclusion,
        issuedAt,
        observations,
        medicalRecord
    } = data;

    if (
        !reportName ||
        typeof reportName !== "string" ||
        !reportName.trim()
    ) {
        return "Valid report name is required";
    }

    if (!allowedCategories.includes(category)) {
        return "Invalid diagnostic report category";
    }

    if (!allowedStatuses.includes(status)) {
        return "Invalid diagnostic report status";
    }

    if (
        conclusion !== undefined &&
        typeof conclusion !== "string"
    ) {
        return "Conclusion must be text";
    }

    if (!issuedAt || isNaN(Date.parse(issuedAt))) {
        return "Valid report issue date is required";
    }

    if (
        observations !== undefined &&
        (
            !Array.isArray(observations) ||
            !observations.every(
                (id) => typeof id === "string"
            )
        )
    ) {
        return "Observations must be an array of IDs";
    }

    if (
        medicalRecord !== undefined &&
        medicalRecord !== null &&
        typeof medicalRecord !== "string"
    ) {
        return "Medical record ID must be a string";
    }

    return null;
};

// Verify linked records belong to the patient
const validateLinkedRecords = async (
    observations,
    medicalRecord,
    userId
) => {
    const uniqueObservationIds = [
        ...new Set(observations.map((id) => id.toString()))
    ];

    const existingObservations = await Observation.find({
        _id: { $in: uniqueObservationIds },
        user: userId
    });

    if (existingObservations.length !== uniqueObservationIds.length) {
        throw new Error(
            "One or more observations were not found or access denied"
        );
    }

    if (medicalRecord) {
        const existingRecord = await MedicalRecord.findOne({
            _id: medicalRecord,
            user: userId
        });

        if (!existingRecord) {
            throw new Error(
                "Medical record not found or access denied"
            );
        }
    }
};

// Create diagnostic report
const createDiagnosticReport = async (req, res) => {
    try {
        const validationError = validateDiagnosticReport({
            ...req.body,
            status: req.body.status || "final"
        });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const {
            reportName,
            category,
            status,
            conclusion,
            issuedAt,
            observations = [],
            medicalRecord = null
        } = req.body;

        await validateLinkedRecords(
            observations,
            medicalRecord,
            req.user.id
        );

        const diagnosticReport = await DiagnosticReport.create({
            user: req.user.id,
            reportName: reportName.trim(),
            category,
            status: status || "final",
            conclusion,
            issuedAt,
            observations,
            medicalRecord
        });

        return res.status(201).json({
            success: true,
            message: "Diagnostic report created successfully",
            diagnosticReport
        });

    } catch (error) {
        console.error(
            "Create diagnostic report error:",
            error.message
        );

        if (
            error.name === "CastError" ||
            error.message.includes("not found") ||
            error.message.includes("access denied")
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while creating diagnostic report"
        });
    }
};

// Get all diagnostic reports
const getDiagnosticReports = async (req, res) => {
    try {
        const reports = await DiagnosticReport.find({
            user: req.user.id
        })
            .populate("observations")
            .sort({ issuedAt: -1 });

        return res.status(200).json({
            success: true,
            totalReports: reports.length,
            diagnosticReports: reports
        });

    } catch (error) {
        console.error(
            "Get diagnostic reports error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Server error while retrieving diagnostic reports"
        });
    }
};

// Get a specific diagnostic report
const getDiagnosticReportById = async (req, res) => {
    try {
        const report = await DiagnosticReport.findOne({
            _id: req.params.id,
            user: req.user.id
        }).populate("observations");

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Diagnostic report not found"
            });
        }

        return res.status(200).json({
            success: true,
            diagnosticReport: report
        });

    } catch (error) {
        console.error(
            "Get diagnostic report error:",
            error.message
        );

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid diagnostic report ID"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while retrieving diagnostic report"
        });
    }
};

// Update diagnostic report
const updateDiagnosticReport = async (req, res) => {
    try {
        const report = await DiagnosticReport.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Diagnostic report not found"
            });
        }

        // Only allow these fields to be updated
        const allowedFields = [
            "reportName",
            "category",
            "status",
            "conclusion",
            "issuedAt",
            "observations",
            "medicalRecord"
        ];

        const invalidFields = Object.keys(req.body).filter(
            (field) => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid or protected fields: " +
                    invalidFields.join(", ")
            });
        }

        // Build updated data while preserving omitted fields
        const updatedData = {
            reportName: report.reportName,
            category: report.category,
            status: report.status,
            conclusion: report.conclusion,
            issuedAt: report.issuedAt,
            observations: report.observations,
            medicalRecord: report.medicalRecord
        };

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updatedData[field] = req.body[field];
            }
        }

        const validationError = validateDiagnosticReport(updatedData);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        // Verify ownership of linked records again
        await validateLinkedRecords(
            updatedData.observations,
            updatedData.medicalRecord,
            req.user.id
        );

        // Update only permitted fields
        report.reportName = updatedData.reportName.trim();
        report.category = updatedData.category;
        report.status = updatedData.status;
        report.conclusion = updatedData.conclusion;
        report.issuedAt = updatedData.issuedAt;
        report.observations = updatedData.observations;
        report.medicalRecord = updatedData.medicalRecord;

        await report.save();

        return res.status(200).json({
            success: true,
            message: "Diagnostic report updated successfully",
            diagnosticReport: report
        });

    } catch (error) {
        console.error(
            "Update diagnostic report error:",
            error.message
        );

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid observation, medical record, or report ID"
            });
        }

        if (
            error.message.includes("not found") ||
            error.message.includes("access denied")
        ) {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while updating diagnostic report"
        });
    }
};

// Synchronize diagnostic report with HAPI FHIR
const syncDiagnosticReport = async (req, res) => {
    try {
        const result = await syncDiagnosticReportToFHIR(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "DiagnosticReport successfully synchronized with HAPI FHIR",
            ...result
        });

    } catch (error) {
        console.error(
            "DiagnosticReport FHIR sync error:",
            error.message
        );

        if (
            error.message.includes("not found") ||
            error.message.includes("access denied")
        ) {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.message.includes("Please synchronize")) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error during DiagnosticReport synchronization"
        });
    }
};

module.exports = {
    createDiagnosticReport,
    getDiagnosticReports,
    getDiagnosticReportById,
    updateDiagnosticReport,
    syncDiagnosticReport
};
