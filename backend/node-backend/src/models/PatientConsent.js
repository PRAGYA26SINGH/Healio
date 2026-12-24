
const mongoose = require("mongoose");

const patientConsentSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        requestingHospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital",
            required: true
        },

        sourceHospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital",
            default: null
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected", "revoked", "expired"],
            default: "pending"
        },

        requestedResources: {
            type: [String],
            enum: [
                "Patient",
                "Condition",
                "Observation",
                "MedicationRequest",
                "DiagnosticReport",
                "DocumentReference"
            ],
            required: true
        },

        purpose: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500
        },

        requestedAt: {
            type: Date,
            default: Date.now
        },

        respondedAt: {
            type: Date,
            default: null
        },

        expiresAt: {
            type: Date,
            default: null
        },

        revokedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

// Efficiently retrieve consent requests for a patient
patientConsentSchema.index({
    patient: 1,
    status: 1
});

// Efficiently retrieve requests made by a hospital
patientConsentSchema.index({
    requestingHospital: 1,
    status: 1
});

const PatientConsent = mongoose.model(
    "PatientConsent",
    patientConsentSchema
);

module.exports = PatientConsent;
