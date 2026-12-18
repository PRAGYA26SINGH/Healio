
const {
    syncMedicalConditionsToFHIR
} = require("../services/conditionFHIRService");

const syncMyConditionsToFHIR = async (req, res) => {
    try {
        const userId = req.user.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
        }

        const result = await syncMedicalConditionsToFHIR(userId);

        return res.status(200).json({
            success: true,
            message: "Medical conditions successfully synchronized with HAPI FHIR",
            fhirPatientId: result.fhirPatientId,
            totalConditions: result.totalConditions,
            conditions: result.syncedConditions
        });

    } catch (error) {
        console.error(
            "Condition FHIR controller error:",
            error.response?.data || error.message
        );

        if (error.message === "Medical profile not found") {
            return res.status(404).json({
                success: false,
                message: "Medical profile not found"
            });
        }

        if (error.message === "Patient not found") {
            return res.status(404).json({
                success: false,
                message: "Patient account not found"
            });
        }

        return res.status(502).json({
            success: false,
            message: "Unable to synchronize medical conditions with FHIR server"
        });
    }
};

module.exports = {
    syncMyConditionsToFHIR
};
