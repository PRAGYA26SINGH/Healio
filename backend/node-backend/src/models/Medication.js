
const mongoose = require("mongoose");

const medicationSchema = new mongoose.Schema(
    {
        // Patient who owns this medication prescription
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        // Medication name
        medicationName: {
            type: String,
            required: true,
            trim: true
        },

        // Dosage, for example: 500 mg
        dosage: {
            type: String,
            required: true,
            trim: true
        },

        // Route of administration
        route: {
            type: String,
            required: true,
            enum: [
                "oral",
                "intravenous",
                "intramuscular",
                "subcutaneous",
                "topical",
                "inhalation",
                "other"
            ]
        },

        // Frequency, for example: Twice daily
        frequency: {
            type: String,
            required: true,
            trim: true
        },

        // Duration of medication in days
        durationDays: {
            type: Number,
            required: true,
            min: 1
        },

        // Total quantity prescribed
        quantity: {
            type: Number,
            required: true,
            min: 1
        },

        // Date when medication was prescribed
        prescribedAt: {
            type: Date,
            required: true
        },

        // Optional prescription instructions
        instructions: {
            type: String,
            trim: true
        },

        // Prescribing doctor's name
        prescribedBy: {
            type: String,
            trim: true
        },

        // HAPI FHIR synchronization details
        fhirMedicationRequestId: {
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

// Efficiently retrieve patient medications by prescription date
medicationSchema.index({
    user: 1,
    prescribedAt: -1
});

const Medication = mongoose.model(
    "Medication",
    medicationSchema
);

module.exports = Medication;
