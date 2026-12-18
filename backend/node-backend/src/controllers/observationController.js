
const Observation = require("../models/Observation");
const {
    syncObservationToFHIR
} = require("../services/observationFHIRService");

// Validate measurement data
const validateObservation = (data) => {
    const allowedTypes = [
        "blood_pressure",
        "heart_rate",
        "body_temperature",
        "blood_glucose",
        "oxygen_saturation"
    ];

    const expectedUnits = {
        blood_pressure: "mmHg",
        heart_rate: "/min",
        body_temperature: "Cel",
        blood_glucose: "mg/dL",
        oxygen_saturation: "%"
    };

    if (!allowedTypes.includes(data.observationType)) {
        return "Invalid observation type";
    }

    if (
        typeof data.value !== "number" ||
        !Number.isFinite(data.value) ||
        data.value < 0
    ) {
        return "Value must be a valid non-negative number";
    }

    if (data.unit !== expectedUnits[data.observationType]) {
        return `Unit must be ${expectedUnits[data.observationType]}`;
    }

    if (
        data.observationType === "blood_pressure" &&
        (
            typeof data.secondaryValue !== "number" ||
            !Number.isFinite(data.secondaryValue) ||
            data.secondaryValue < 0
        )
    ) {
        return "A valid diastolic value is required for blood pressure";
    }

    if (
        data.observationType !== "blood_pressure" &&
        data.secondaryValue !== undefined
    ) {
        return "Secondary value is only allowed for blood pressure";
    }

    if (
        !data.measuredAt ||
        Number.isNaN(Date.parse(data.measuredAt))
    ) {
        return "A valid measurement date and time is required";
    }

    if (
        data.notes !== undefined &&
        typeof data.notes !== "string"
    ) {
        return "Notes must be text";
    }

    return null;
};

// CREATE OBSERVATION
const createObservation = async (req, res) => {
    try {
        const validationError =
            validateObservation(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const {
            observationType,
            value,
            secondaryValue,
            unit,
            notes,
            measuredAt
        } = req.body;

        const observation = await Observation.create({
            user: req.user.id,
            observationType,
            value,
            secondaryValue,
            unit,
            notes,
            measuredAt
        });

        return res.status(201).json({
            success: true,
            message: "Observation created successfully",
            observation
        });

    } catch (error) {
        console.error(
            "Create observation error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Server error while creating observation"
        });
    }
};

// GET ALL OBSERVATIONS FOR LOGGED-IN PATIENT
const getObservations = async (req, res) => {
    try {
        const observations = await Observation.find({
            user: req.user.id
        }).sort({
            measuredAt: -1
        });

        return res.status(200).json({
            success: true,
            totalObservations: observations.length,
            observations
        });

    } catch (error) {
        console.error(
            "Get observations error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Server error while retrieving observations"
        });
    }
};

// GET ONE OBSERVATION
const getObservationById = async (req, res) => {
    try {
        const observation = await Observation.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!observation) {
            return res.status(404).json({
                success: false,
                message: "Observation not found"
            });
        }

        return res.status(200).json({
            success: true,
            observation
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid observation ID"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while retrieving observation"
        });
    }
};

// SYNCHRONIZE OBSERVATION WITH HAPI FHIR
const syncObservation = async (req, res) => {
    try {
        const result = await syncObservationToFHIR(
            req.params.id,
            req.user.id
        );

        return res.status(200).json(result);

    } catch (error) {
        console.error(
            "Observation FHIR sync error:",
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

        return res.status(500).json({
            success: false,
            message: "Failed to synchronize observation with HAPI FHIR"
        });
    }
};

module.exports = {
    createObservation,
    getObservations,
    getObservationById,
    syncObservation
};
