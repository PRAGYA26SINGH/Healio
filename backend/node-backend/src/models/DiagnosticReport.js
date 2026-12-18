
const mongoose = require("mongoose");

const diagnosticReportSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        reportName: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            enum: [
                "laboratory",
                "radiology",
                "pathology",
                "other"
            ]
        },

        status: {
            type: String,
            required: true,
            enum: [
                "registered",
                "partial",
                "preliminary",
                "final",
                "amended",
                "corrected",
                "cancelled",
                "entered-in-error",
                "unknown"
            ],
            default: "final"
        },

        conclusion: {
            type: String,
            trim: true
        },

        issuedAt: {
            type: Date,
            required: true
        },

        observations: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Observation"
            }
        ],

        medicalRecord: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MedicalRecord",
            default: null
        },

        fhirDiagnosticReportId: {
            type: String,
            default: null,
            index: true
        },

        fhirLastSyncedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

diagnosticReportSchema.index({
    user: 1,
    issuedAt: -1
});

const DiagnosticReport = mongoose.model(
    "DiagnosticReport",
    diagnosticReportSchema
);

module.exports = DiagnosticReport;
