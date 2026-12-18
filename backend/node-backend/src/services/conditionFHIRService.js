
const MedicalProfile = require("../models/MedicalProfile");

const { fhirClient } = require("./fhirService");
const { syncPatientToFHIR } = require("./patientFHIRService");

const {
    mapMedicalConditionToFHIR
} = require("./conditionFHIRMapper");

const CONDITION_IDENTIFIER_SYSTEM =
    "https://healio.app/identifiers/medical-condition";

const syncMedicalConditionsToFHIR = async (userId) => {
    try {
        const medicalProfile = await MedicalProfile.findOne({
            user: userId
        });

        if (!medicalProfile) {
            throw new Error("Medical profile not found");
        }

        const patientResult = await syncPatientToFHIR(userId);

        const fhirPatientId = patientResult.fhirPatientId;

        const conditions = medicalProfile.medicalConditions || [];

        const syncedConditions = [];

        for (const medicalCondition of conditions) {
            const fhirCondition = mapMedicalConditionToFHIR(
                medicalCondition,
                fhirPatientId
            );

            const identifier =
                `${CONDITION_IDENTIFIER_SYSTEM}|${medicalCondition._id}`;

            fhirCondition.identifier = [
                {
                    system: CONDITION_IDENTIFIER_SYSTEM,
                    value: medicalCondition._id.toString()
                }
            ];

            const searchResponse = await fhirClient.get(
                "/Condition",
                {
                    params: {
                        identifier
                    }
                }
            );

            const entries = searchResponse.data.entry || [];

            let response;

            if (entries.length > 0) {
                const existingConditionId =
                    entries[0].resource.id;

                response = await fhirClient.put(
                    `/Condition/${existingConditionId}`,
                    {
                        ...fhirCondition,
                        id: existingConditionId
                    }
                );
            } else {
                response = await fhirClient.post(
                    "/Condition",
                    fhirCondition
                );
            }

            syncedConditions.push(response.data);
        }

        return {
            fhirPatientId,
            totalConditions: conditions.length,
            syncedConditions
        };

    } catch (error) {
        console.error(
            "Condition FHIR synchronization failed:",
            error.response?.data || error.message
        );

        throw error;
    }
};

module.exports = {
    syncMedicalConditionsToFHIR
};
