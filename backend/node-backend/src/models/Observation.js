
const mongoose = require("mongoose");

const observationSchema = new mongoose.Schema(
    {
        // Patient who owns this observation
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        // Type of clinical measurement
        observationType: {
            type: String,
            required: true,
            enum: [
                "blood_pressure",
                "heart_rate",
                "body_temperature",
                "blood_glucose",
                "oxygen_saturation"
            ]
        },

        // Numeric measurement value
        value: {
            type: Number,
            required: true
        },

        // Unit of measurement
        unit: {
            type: String,
            required: true,
            trim: true
        },

        // Second value for blood pressure (diastolic)
        secondaryValue: {
            type: Number
        },

        // Optional clinical notes
        notes: {
            type: String,
            trim: true
        },

        // Date and time of measurement
        measuredAt: {
            type: Date,
            required: true
        },

        // HAPI FHIR synchronization details
        fhirObservationId: {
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

// Efficiently retrieve a patient's observations by date
observationSchema.index({
    user: 1,
    measuredAt: -1
});

const Observation = mongoose.model(
    "Observation",
    observationSchema
);

module.exports = Observation;
