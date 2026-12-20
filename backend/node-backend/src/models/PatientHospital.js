
const mongoose = require("mongoose");

const patientHospitalSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        hospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital",
            required: true
        },

        status: {
            type: String,
            enum: ["active", "completed"],
            default: "active"
        },

        associatedAt: {
            type: Date,
            default: Date.now
        },

        endedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate patient-hospital associations
patientHospitalSchema.index(
    { patient: 1, hospital: 1 },
    { unique: true }
);

// Support efficient patient and hospital lookups
patientHospitalSchema.index({ patient: 1, status: 1 });
patientHospitalSchema.index({ hospital: 1, status: 1 });

const PatientHospital = mongoose.model(
    "PatientHospital",
    patientHospitalSchema
);

module.exports = PatientHospital;
