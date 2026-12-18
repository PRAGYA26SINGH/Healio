
const {
    syncMedicalRecordToFHIR
} = require("../services/documentReferenceFHIRService");

// Synchronize a patient's medical record with HAPI FHIR
const syncMyMedicalRecordToFHIR = async (req, res) => {
    try {
        const userId = req.user.id;
        const { recordId } = req.params;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
        }

        if (!recordId) {
            return res.status(400).json({
                success: false,
                message: "Medical record ID is required"
            });
        }

        const result = await syncMedicalRecordToFHIR(
            recordId,
            userId
        );

        return res.status(200).json({
            success: true,
            message: "Medical record successfully synchronized with HAPI FHIR",
            fhirDocumentReferenceId:
                result.fhirDocumentReferenceId,
            documentReference: result.documentReference
        });

    } catch (error) {
        console.error(
            "DocumentReference controller error:",
            error.response?.data || error.message
        );

        if (
            error.message === "Medical record not found"
        ) {
            return res.status(404).json({
                success: false,
                message: "Medical record not found"
            });
        }

        if (
            error.message === "Patient not found"
        ) {
            return res.status(404).json({
                success: false,
                message: "Patient account not found"
            });
        }

        return res.status(502).json({
            success: false,
            message: "Unable to synchronize medical record with FHIR server"
        });
    }
};

module.exports = {
    syncMyMedicalRecordToFHIR
};
