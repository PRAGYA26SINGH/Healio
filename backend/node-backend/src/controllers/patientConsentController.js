
const mongoose = require("mongoose");

const PatientConsent = require("../models/PatientConsent");
const PatientHospital = require("../models/PatientHospital");
const Hospital = require("../models/Hospital");
const User = require("../models/User");

const allowedResources = [
    "Patient",
    "Condition",
    "Observation",
    "MedicationRequest",
    "DiagnosticReport",
    "DocumentReference"
];

// 1. Hospital creates a patient data access request
const createConsentRequest = async (req, res) => {
    try {
        const { patientId, requestedResources, purpose, sourceHospitalId } = req.body;
        const hospitalId = req.user.id;

        // Validate patient ID
        if (!mongoose.Types.ObjectId.isValid(patientId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid patient ID."
            });
        }

        // Verify requesting hospital
        const hospital = await Hospital.findById(hospitalId);

        if (!hospital || hospital.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Hospital is not authorized to request patient data."
            });
        }

        // Verify patient
        const patient = await User.findOne({
            _id: patientId,
            role: "patient"
        });

        if (!patient) {
            return res.status(404).json({
                success: false,
                message: "Patient not found."
            });
        }

        // Verify active patient-hospital association
        const association = await PatientHospital.findOne({
            patient: patientId,
            hospital: hospitalId,
            status: "active"
        });

        if (!association) {
            return res.status(403).json({
                success: false,
                message: "Hospital is not associated with this patient."
            });
        }

        // Validate requested resources
        if (
            !Array.isArray(requestedResources) ||
            requestedResources.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "At least one resource must be requested."
            });
        }

        const invalidResources = requestedResources.filter(
            resource => !allowedResources.includes(resource)
        );

        if (invalidResources.length > 0) {
            return res.status(400).json({
                success: false,
                message: "One or more requested resources are invalid.",
                invalidResources
            });
        }

        // Validate purpose
        if (
            !purpose ||
            typeof purpose !== "string" ||
            !purpose.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Purpose of access is required."
            });
        }

        if (purpose.trim().length > 500) {
            return res.status(400).json({
                success: false,
                message: "Purpose cannot exceed 500 characters."
            });
        }

        // Validate optional source hospital
        let sourceHospital = null;

        if (sourceHospitalId) {
            if (!mongoose.Types.ObjectId.isValid(sourceHospitalId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid source hospital ID."
                });
            }

            sourceHospital = await Hospital.findOne({
                _id: sourceHospitalId,
                status: "active"
            });

            if (!sourceHospital) {
                return res.status(404).json({
                    success: false,
                    message: "Source hospital not found or inactive."
                });
            }

            if (sourceHospital._id.toString() === hospitalId.toString()) {
                return res.status(400).json({
                    success: false,
                    message: "Requesting and source hospitals cannot be the same."
                });
            }
        }

        // Prevent duplicate pending requests
        const existingRequest = await PatientConsent.findOne({
            patient: patientId,
            requestingHospital: hospitalId,
            status: "pending"
        });

        if (existingRequest) {
            return res.status(409).json({
                success: false,
                message: "A pending consent request already exists for this patient."
            });
        }

        // Create consent request
        const consent = await PatientConsent.create({
            patient: patientId,
            requestingHospital: hospitalId,
            sourceHospital: sourceHospital ? sourceHospital._id : null,
            requestedResources: [...new Set(requestedResources)],
            purpose: purpose.trim(),
            status: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Patient consent request created successfully.",
            consent
        });

    } catch (error) {
        console.error("Create consent request error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating consent request."
        });
    }
};


// 2. Patient views their incoming consent requests
const getPatientConsentRequests = async (req, res) => {
    try {
        const patientId = req.user.id;

        // Mark expired approved requests
        await PatientConsent.updateMany(
            {
                patient: patientId,
                status: "approved",
                expiresAt: { $ne: null, $lte: new Date() }
            },
            {
                $set: { status: "expired" }
            }
        );

        const requests = await PatientConsent.find({
            patient: patientId
        })
            .populate("requestingHospital", "hospitalName hospitalCode email")
            .populate("sourceHospital", "hospitalName hospitalCode")
            .sort({ requestedAt: -1 });

        return res.status(200).json({
            success: true,
            totalRequests: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get patient consent requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching consent requests."
        });
    }
};


// 3. Patient approves or rejects a consent request
const respondToConsentRequest = async (req, res) => {
    try {
        const { consentId } = req.params;
        const { decision, validityDays } = req.body;
        const patientId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(consentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid consent request ID."
            });
        }

        if (!["approved", "rejected"].includes(decision)) {
            return res.status(400).json({
                success: false,
                message: "Decision must be either approved or rejected."
            });
        }

        const consent = await PatientConsent.findOne({
            _id: consentId,
            patient: patientId,
            status: "pending"
        });

        if (!consent) {
            return res.status(404).json({
                success: false,
                message: "Pending consent request not found."
            });
        }

        consent.status = decision;
        consent.respondedAt = new Date();

        if (decision === "approved") {
            const days = validityDays === undefined ? 30 : Number(validityDays);

            if (
                !Number.isInteger(days) ||
                days < 1 ||
                days > 365
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Consent validity must be between 1 and 365 days."
                });
            }

            consent.expiresAt = new Date(
                Date.now() + days * 24 * 60 * 60 * 1000
            );
        } else {
            consent.expiresAt = null;
        }

        await consent.save();

        return res.status(200).json({
            success: true,
            message: `Consent request ${decision} successfully.`,
            consent
        });

    } catch (error) {
        console.error("Respond to consent request error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while responding to consent request."
        });
    }
};


// 4. Patient revokes previously approved consent
const revokeConsent = async (req, res) => {
    try {
        const { consentId } = req.params;
        const patientId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(consentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid consent request ID."
            });
        }

        const consent = await PatientConsent.findOne({
            _id: consentId,
            patient: patientId,
            status: "approved"
        });

        if (!consent) {
            return res.status(404).json({
                success: false,
                message: "Active approved consent not found."
            });
        }

        // Check expiry before revoking
        if (consent.expiresAt && consent.expiresAt <= new Date()) {
            consent.status = "expired";
            await consent.save();

            return res.status(400).json({
                success: false,
                message: "This consent has already expired."
            });
        }

        consent.status = "revoked";
        consent.revokedAt = new Date();
        consent.respondedAt = new Date();

        await consent.save();

        return res.status(200).json({
            success: true,
            message: "Patient consent revoked successfully.",
            consent
        });

    } catch (error) {
        console.error("Revoke consent error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while revoking consent."
        });
    }
};


// 5. Hospital views the status of its consent requests
const getHospitalConsentRequests = async (req, res) => {
    try {
        const hospitalId = req.user.id;

        const hospital = await Hospital.findById(hospitalId);

        if (!hospital || hospital.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Hospital is not authorized."
            });
        }

        // Mark expired approved requests
        await PatientConsent.updateMany(
            {
                requestingHospital: hospitalId,
                status: "approved",
                expiresAt: { $ne: null, $lte: new Date() }
            },
            {
                $set: { status: "expired" }
            }
        );

        const requests = await PatientConsent.find({
            requestingHospital: hospitalId
        })
            .populate("patient", "name email")
            .populate("sourceHospital", "hospitalName hospitalCode")
            .sort({ requestedAt: -1 });

        return res.status(200).json({
            success: true,
            totalRequests: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get hospital consent requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching hospital consent requests."
        });
    }
};


module.exports = {
    createConsentRequest,
    getPatientConsentRequests,
    respondToConsentRequest,
    revokeConsent,
    getHospitalConsentRequests
};
