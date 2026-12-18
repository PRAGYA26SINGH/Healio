
const {
    syncPatientToFHIR
} = require("../services/patientFHIRService");

// Synchronize logged-in patient's information with HAPI FHIR
const syncMyPatientToFHIR = async (req, res) => {
    try {
        const userId = req.user.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
        }

        const result = await syncPatientToFHIR(userId);

        return res.status(200).json({
            success: true,
            message: "Patient successfully synchronized with HAPI FHIR",
            fhirPatientId: result.fhirPatientId,
            patient: result.patient
        });

    } catch (error) {
        console.error(
            "Patient FHIR controller error:",
            error.response?.data || error.message
        );

        if (error.message === "Patient not found") {
            return res.status(404).json({
                success: false,
                message: "Patient account not found"
            });
        }

        return res.status(502).json({
            success: false,
            message: "Unable to synchronize patient with FHIR server"
        });
    }
};

module.exports = {
    syncMyPatientToFHIR
};
