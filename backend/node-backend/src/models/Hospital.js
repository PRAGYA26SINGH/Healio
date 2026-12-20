
const mongoose = require("mongoose");

const hospitalSchema = new mongoose.Schema(
    {
        hospitalName: {
            type: String,
            required: true,
            trim: true
        },

        hospitalCode: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        address: {
            street: {
                type: String,
                required: true,
                trim: true
            },
            city: {
                type: String,
                required: true,
                trim: true
            },
            state: {
                type: String,
                required: true,
                trim: true
            },
            country: {
                type: String,
                required: true,
                trim: true
            },
            postalCode: {
                type: String,
                required: true,
                trim: true
            }
        },

        status: {
            type: String,
            enum: ["active", "inactive", "suspended"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

const Hospital = mongoose.model("Hospital", hospitalSchema);

module.exports = Hospital;
