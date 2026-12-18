
const MedicalRecord = require("../models/MedicalRecord");

const { fhirClient } = require("./fhirService");
const { syncPatientToFHIR } = require("./patientFHIRService");

const {
    mapMedicalRecordToDocumentReference
} = require("./documentReferenceFHIRMapper");

const DOCUMENT_IDENTIFIER_SYSTEM =
    "https://healio.app/identifiers/medical-record";

const syncMedicalRecordToFHIR = async (recordId, userId) => {
    try {
        // 1. Find the medical record and verify ownership
        const medicalRecord = await MedicalRecord.findOne({
            _id: recordId,
            user: userId
        });

        if (!medicalRecord) {
            throw new Error("Medical record not found");
        }

        // 2. Ensure the patient has a FHIR Patient resource
        const patientResult = await syncPatientToFHIR(userId);

        const fhirPatientId = patientResult.fhirPatientId;

        // 3. Map MongoDB medical record into FHIR format
        const fhirDocumentReference =
            mapMedicalRecordToDocumentReference(
                medicalRecord,
                fhirPatientId
            );

        let existingDocumentId =
            medicalRecord.fhirDocumentReferenceId;

        // 4. Search HAPI FHIR if no saved DocumentReference ID exists
        if (!existingDocumentId) {
            const searchResponse = await fhirClient.get(
                "/DocumentReference",
                {
                    params: {
                        identifier:
                            `${DOCUMENT_IDENTIFIER_SYSTEM}|${medicalRecord._id}`
                    }
                }
            );

            const entries = searchResponse.data.entry || [];

            if (entries.length > 0) {
                existingDocumentId =
                    entries[0].resource.id;
            }
        }

        let response;

        // 5. Update existing resource or create a new one
        if (existingDocumentId) {
            response = await fhirClient.put(
                `/DocumentReference/${existingDocumentId}`,
                {
                    ...fhirDocumentReference,
                    id: existingDocumentId
                }
            );
        } else {
            response = await fhirClient.post(
                "/DocumentReference",
                fhirDocumentReference
            );
        }

        // 6. Verify the returned FHIR resource ID
        const fhirDocumentReferenceId = response.data.id;

        if (!fhirDocumentReferenceId) {
            throw new Error(
                "FHIR DocumentReference ID was not returned"
            );
        }

        // 7. Save FHIR mapping in MongoDB
        medicalRecord.fhirDocumentReferenceId =
            fhirDocumentReferenceId;

        medicalRecord.fhirLastSyncedAt = new Date();

        await medicalRecord.save();

        return {
            fhirDocumentReferenceId,
            documentReference: response.data
        };

    } catch (error) {
        console.error(
            "DocumentReference synchronization failed:",
            error.response?.data || error.message
        );

        throw error;
    }
};

module.exports = {
    syncMedicalRecordToFHIR
};
