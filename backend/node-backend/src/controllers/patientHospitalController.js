
const mongoose = require("mongoose");

const User = require("../models/User");
const Hospital = require("../models/Hospital");
const PatientHospital = require("../models/PatientHospital");

// Associate a patient with the authenticated hospital
const createPatientAssociation = async (req, res) => {
    try {
        const { patientId } = req.body;

        // Validate patient ID
        if (!patientId || !mongoose.Types.ObjectId.isValid(patientId)) {
            return res.status(400).json({
                success: false,
                message: "A valid patient ID is required."
            });
        }

        // Verify the authenticated hospital exists and is active
        const hospital = await Hospital.findById(req.user.id);

        if (!hospital || hospital.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Hospital account is not active or does not exist."
            });
        }

        // Verify the patient exists
        const patient = await User.findById(patientId);

        if (!patient || patient.role !== "patient") {
            return res.status(404).json({
                success: false,
                message: "Patient not found."
            });
        }

        // Check whether association already exists
        const existingAssociation = await PatientHospital.findOne({
            patient: patientId,
            hospital: hospital._id
        });

        if (existingAssociation) {
            return res.status(409).json({
                success: false,
                message: "Patient is already associated with this hospital."
            });
        }

        // Create association
        const association = await PatientHospital.create({
            patient: patientId,
            hospital: hospital._id
        });

        return res.status(201).json({
            success: true,
            message: "Patient successfully associated with the hospital.",
            association
        });

    } catch (error) {
        // Handle duplicate association caused by concurrent requests
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Patient is already associated with this hospital."
            });
        }

        console.error("Patient association error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating patient association."
        });
    }
};

// Get patients associated with the authenticated hospital
const getHospitalPatients = async (req, res) => {
    try {
        const hospital = await Hospital.findById(req.user.id);

        if (!hospital || hospital.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Hospital account is not active or does not exist."
            });
        }

        const associations = await PatientHospital.find({
            hospital: hospital._id,
            status: "active"
        })
            .populate("patient", "name email")
            .sort({ associatedAt: -1 });

        return res.status(200).json({
            success: true,
            totalPatients: associations.length,
            associations
        });

    } catch (error) {
        console.error("Get hospital patients error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while retrieving hospital patients."
        });
    }
};

module.exports = {
    createPatientAssociation,
    getHospitalPatients
};
