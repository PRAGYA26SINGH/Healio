
const Medication = require("../models/Medication");

const {
    syncMedicationToFHIR
} = require("../services/medicationFHIRService");

// Validate medication data
const validateMedication = (data) => {
    if (
        !data.medicationName ||
        typeof data.medicationName !== "string" ||
        !data.medicationName.trim()
    ) {
        return "Medication name is required";
    }

    if (
        !data.dosage ||
        typeof data.dosage !== "string" ||
        !data.dosage.trim()
    ) {
        return "Medication dosage is required";
    }

    const allowedRoutes = [
        "oral",
        "intravenous",
        "intramuscular",
        "subcutaneous",
        "topical",
        "inhalation",
        "other"
    ];

    if (!allowedRoutes.includes(data.route)) {
        return "Invalid medication route";
    }

    if (
        !data.frequency ||
        typeof data.frequency !== "string" ||
        !data.frequency.trim()
    ) {
        return "Medication frequency is required";
    }

    if (
        !Number.isInteger(data.durationDays) ||
        data.durationDays < 1
    ) {
        return "Duration must be a positive whole number";
    }

    if (
        !Number.isInteger(data.quantity) ||
        data.quantity < 1
    ) {
        return "Quantity must be a positive whole number";
    }

    if (
        !data.prescribedAt ||
        Number.isNaN(Date.parse(data.prescribedAt))
    ) {
        return "A valid prescription date is required";
    }

    if (
        data.instructions !== undefined &&
        typeof data.instructions !== "string"
    ) {
        return "Instructions must be text";
    }

    if (
        data.prescribedBy !== undefined &&
        typeof data.prescribedBy !== "string"
    ) {
        return "Prescribing doctor's name must be text";
    }

    return null;
};

// CREATE MEDICATION
const createMedication = async (req, res) => {
    try {
        const validationError =
            validateMedication(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const {
            medicationName,
            dosage,
            route,
            frequency,
            durationDays,
            quantity,
            prescribedAt,
            instructions,
            prescribedBy
        } = req.body;

        const medication = await Medication.create({
            user: req.user.id,
            medicationName,
            dosage,
            route,
            frequency,
            durationDays,
            quantity,
            prescribedAt,
            instructions,
            prescribedBy
        });

        return res.status(201).json({
            success: true,
            message: "Medication created successfully",
            medication
        });

    } catch (error) {
        console.error(
            "Create medication error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Server error while creating medication"
        });
    }
};

// GET ALL MEDICATIONS FOR LOGGED-IN PATIENT
const getMedications = async (req, res) => {
    try {
        const medications = await Medication.find({
            user: req.user.id
        }).sort({
            prescribedAt: -1
        });

        return res.status(200).json({
            success: true,
            totalMedications: medications.length,
            medications
        });

    } catch (error) {
        console.error(
            "Get medications error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Server error while retrieving medications"
        });
    }
};

// GET ONE MEDICATION
const getMedicationById = async (req, res) => {
    try {
        const medication = await Medication.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!medication) {
            return res.status(404).json({
                success: false,
                message: "Medication not found"
            });
        }

        return res.status(200).json({
            success: true,
            medication
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid medication ID"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while retrieving medication"
        });
    }
};

// SYNCHRONIZE MEDICATION WITH HAPI FHIR
const syncMedication = async (req, res) => {
    try {
        const result = await syncMedicationToFHIR(
            req.params.id,
            req.user.id
        );

        return res.status(200).json(result);

    } catch (error) {
        console.error(
            "Medication FHIR sync error:",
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
            message:
                "Failed to synchronize medication with HAPI FHIR"
        });
    }
};

module.exports = {
    createMedication,
    getMedications,
    getMedicationById,
    syncMedication
};
