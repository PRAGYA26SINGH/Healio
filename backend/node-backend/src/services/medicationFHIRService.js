
const Medication = require("../models/Medication");

const {
    syncPatientToFHIR
} = require("./patientFHIRService");

const {
    mapMedicationToFHIR
} = require("./medicationFHIRMapper");

const {
    fhirClient
} = require("./fhirService");

const IDENTIFIER_SYSTEM =
    "https://healio.app/identifiers/medication";

// Synchronize one medication with HAPI FHIR
const syncMedicationToFHIR = async (
    medicationId,
    userId
) => {
    // 1. Find medication and verify ownership
    const medication = await Medication.findOne({
        _id: medicationId,
        user: userId
    });

    if (!medication) {
        throw new Error(
            "Medication not found or access denied"
        );
    }

    // 2. Ensure FHIR Patient resource exists
    const patientResult =
        await syncPatientToFHIR(userId);

    const fhirPatientId =
        patientResult.fhirPatientId;

    if (!fhirPatientId) {
        throw new Error(
            "Unable to obtain FHIR Patient ID"
        );
    }

    // 3. Convert MongoDB medication into FHIR format
    const fhirMedicationRequest =
        mapMedicationToFHIR(
            medication,
            fhirPatientId
        );

    // 4. Search for an existing MedicationRequest
    let existingFHIRMedicationRequestId =
        medication.fhirMedicationRequestId;

    if (!existingFHIRMedicationRequestId) {
        const searchResponse =
            await fhirClient.get(
                "/MedicationRequest",
                {
                    params: {
                        identifier:
                            `${IDENTIFIER_SYSTEM}|${medication._id}`
                    }
                }
            );

        const entries =
            searchResponse.data.entry || [];

        if (entries.length > 0) {
            existingFHIRMedicationRequestId =
                entries[0].resource.id;
        }
    }

    // 5. Create or update FHIR resource
    let savedFHIRMedicationRequest;

    if (existingFHIRMedicationRequestId) {
        const updateResponse =
            await fhirClient.put(
                `/MedicationRequest/${existingFHIRMedicationRequestId}`,
                fhirMedicationRequest
            );

        savedFHIRMedicationRequest =
            updateResponse.data;

    } else {
        const createResponse =
            await fhirClient.post(
                "/MedicationRequest",
                fhirMedicationRequest
            );

        savedFHIRMedicationRequest =
            createResponse.data;
    }

    // 6. Validate HAPI FHIR response
    if (
        !savedFHIRMedicationRequest ||
        !savedFHIRMedicationRequest.id
    ) {
        throw new Error(
            "HAPI FHIR did not return a valid MedicationRequest ID"
        );
    }

    // 7. Save synchronization details in MongoDB
    medication.fhirMedicationRequestId =
        savedFHIRMedicationRequest.id;

    medication.fhirLastSyncedAt =
        new Date();

    await medication.save();

    // 8. Return result
    return {
        success: true,
        message:
            "Medication successfully synchronized with HAPI FHIR",
        fhirPatientId,
        fhirMedicationRequestId:
            savedFHIRMedicationRequest.id,
        medicationRequest:
            savedFHIRMedicationRequest
    };
};

module.exports = {
    syncMedicationToFHIR
};
