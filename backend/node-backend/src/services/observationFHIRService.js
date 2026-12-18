
const Observation = require("../models/Observation");

const {
    syncPatientToFHIR
} = require("./patientFHIRService");

const {
    mapObservationToFHIR
} = require("./observationFHIRMapper");

// Import the actual Axios client using destructuring
const {
    fhirClient
} = require("./fhirService");

const IDENTIFIER_SYSTEM =
    "https://healio.app/identifiers/observation";

// Synchronize one observation with HAPI FHIR
const syncObservationToFHIR = async (
    observationId,
    userId
) => {
    // 1. Find observation and verify ownership
    const observation = await Observation.findOne({
        _id: observationId,
        user: userId
    });

    if (!observation) {
        throw new Error(
            "Observation not found or access denied"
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

    // 3. Convert MongoDB observation to FHIR format
    const fhirObservation =
        mapObservationToFHIR(
            observation,
            fhirPatientId
        );

    // 4. Search for an existing FHIR Observation
    let existingFHIRObservationId =
        observation.fhirObservationId;

    if (!existingFHIRObservationId) {
        const searchResponse =
            await fhirClient.get(
                "/Observation",
                {
                    params: {
                        identifier:
                            `${IDENTIFIER_SYSTEM}|${observation._id}`
                    }
                }
            );

        const entries =
            searchResponse.data.entry || [];

        if (entries.length > 0) {
            existingFHIRObservationId =
                entries[0].resource.id;
        }
    }

    // 5. Create or update FHIR Observation
    let savedFHIRObservation;

    if (existingFHIRObservationId) {
        const updateResponse =
            await fhirClient.put(
                `/Observation/${existingFHIRObservationId}`,
                fhirObservation
            );

        savedFHIRObservation =
            updateResponse.data;

    } else {
        const createResponse =
            await fhirClient.post(
                "/Observation",
                fhirObservation
            );

        savedFHIRObservation =
            createResponse.data;
    }

    // 6. Validate HAPI FHIR response
    if (
        !savedFHIRObservation ||
        !savedFHIRObservation.id
    ) {
        throw new Error(
            "HAPI FHIR did not return a valid Observation ID"
        );
    }

    // 7. Save synchronization details in MongoDB
    observation.fhirObservationId =
        savedFHIRObservation.id;

    observation.fhirLastSyncedAt =
        new Date();

    await observation.save();

    // 8. Return synchronization result
    return {
        success: true,
        message:
            "Observation successfully synchronized with HAPI FHIR",
        fhirPatientId,
        fhirObservationId:
            savedFHIRObservation.id,
        observation:
            savedFHIRObservation
    };
};

module.exports = {
    syncObservationToFHIR
};
