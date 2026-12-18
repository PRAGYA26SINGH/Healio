
const User = require("../models/User");
const MedicalProfile = require("../models/MedicalProfile");

const { fhirClient } = require("./fhirService");
const { mapPatientToFHIR } = require("./patientFHIRMapper");

const PATIENT_IDENTIFIER_SYSTEM =
    "https://healio.app/identifiers/patient";

const syncPatientToFHIR = async (userId) => {
    try {
        // 1. Find patient account
        const user = await User.findById(userId);

        if (!user) {
            throw new Error("Patient not found");
        }

        // 2. Find patient's medical profile
        const medicalProfile = await MedicalProfile.findOne({
            user: userId
        });

        // 3. Convert MongoDB data into FHIR Patient format
        const fhirPatient = mapPatientToFHIR(
            user,
            medicalProfile
        );

        let existingPatientId = medicalProfile?.fhirPatientId;

        // 4. If no saved FHIR ID exists, search using the
        // unique Healio patient identifier
        if (!existingPatientId) {
            const searchResponse = await fhirClient.get("/Patient", {
                params: {
                    identifier: `${PATIENT_IDENTIFIER_SYSTEM}|${user._id}`
                }
            });

            const entries = searchResponse.data.entry || [];

            if (entries.length > 0) {
                existingPatientId = entries[0].resource.id;
            }
        }

        let response;

        // 5. Update existing Patient or create a new one
        if (existingPatientId) {
            response = await fhirClient.put(
                `/Patient/${existingPatientId}`,
                {
                    ...fhirPatient,
                    id: existingPatientId
                }
            );
        } else {
            response = await fhirClient.post(
                "/Patient",
                fhirPatient
            );
        }

        // 6. Extract FHIR Patient ID
        const fhirPatientId = response.data.id;

        if (!fhirPatientId) {
            throw new Error("FHIR Patient ID was not returned");
        }

        // 7. Save mapping in MongoDB when a profile exists
        if (medicalProfile) {
            medicalProfile.fhirPatientId = fhirPatientId;
            medicalProfile.fhirLastSyncedAt = new Date();

            await medicalProfile.save();
        }

        return {
            fhirPatientId,
            patient: response.data
        };

    } catch (error) {
        console.error(
            "Patient FHIR synchronization failed:",
            error.response?.data || error.message
        );

        throw error;
    }
};

module.exports = {
    syncPatientToFHIR
};
