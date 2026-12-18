
const mongoose = require("mongoose");

const medicalProfileSchema = new mongoose.Schema(
    {
        // Link profile to its patient account
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },
        fhirPatientId: {
           type: String,
           default: null,
           index: true
       },

        fhirLastSyncedAt: {
           type: Date,
           default: null
        },

        // Basic medical information
        dateOfBirth: {
            type: Date
        },

        gender: {
            type: String,
            trim: true
        },

        bloodGroup: {
            type: String,
            enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
        },

        // Emergency contact
        emergencyContact: {
            name: String,
            relationship: String,
            phone: String
        },

        // Existing medical conditions
        medicalConditions: [
            {
                name: {
                    type: String,
                    required: true,
                    trim: true
                },
                diagnosedAt: Date,
                notes: String
            }
        ],

        // Patient allergies
        allergies: [
            {
                substance: {
                    type: String,
                    required: true,
                    trim: true
                },
                reaction: String,
                notes: String
            }
        ],

        // Previous surgeries
        surgeries: [
            {
                procedure: {
                    type: String,
                    required: true,
                    trim: true
                },
                date: Date,
                notes: String
            }
        ]
    },
    {
        timestamps: true
    }
);

const MedicalProfile = mongoose.model(
    "MedicalProfile",
    medicalProfileSchema
);

module.exports = MedicalProfile;
