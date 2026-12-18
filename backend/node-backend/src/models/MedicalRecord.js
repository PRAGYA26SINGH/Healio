
const mongoose = require("mongoose");

const medicalRecordSchema = new mongoose.Schema(
    {
        // Patient who owns this medical record
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        fhirDocumentReferenceId: {
            type: String,
            default: null,
            index: true
        },

        fhirLastSyncedAt: {
            type: Date,
            default: null
        },

        // Document title
        title: {
            type: String,
            required: [true, "Record title is required"],
            trim: true
        },

        // Type of medical document
        recordType: {
            type: String,
            required: [true, "Record type is required"],
            enum: [
                "lab_report",
                "prescription",
                "discharge_summary",
                "imaging_report",
                "consultation",
                "other"
            ]
        },

        // Hospital or clinic that issued the document
        hospitalName: {
            type: String,
            trim: true
        },

        // Date of the medical record
        recordDate: {
            type: Date
        },

        // Additional information
        description: {
            type: String,
            trim: true
        },

        // Stored file information
        fileName: {
            type: String,
            required: true
        },

        originalFileName: {
            type: String,
            required: true
        },

        filePath: {
            type: String,
            required: true
        },

        mimeType: {
            type: String,
            required: true
        },

        fileSize: {
            type: Number,
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Index to retrieve a patient's records efficiently
medicalRecordSchema.index({ user: 1, recordDate: -1 });

const MedicalRecord = mongoose.model(
    "MedicalRecord",
    medicalRecordSchema
);

module.exports = MedicalRecord;
