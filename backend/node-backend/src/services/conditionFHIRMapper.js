
const mapMedicalConditionToFHIR = (
    medicalCondition,
    fhirPatientId
) => {
    if (!medicalCondition || !medicalCondition.name) {
        throw new Error("Valid medical condition is required");
    }

    if (!fhirPatientId) {
        throw new Error("FHIR Patient ID is required");
    }

    const condition = {
        resourceType: "Condition",

        clinicalStatus: {
            coding: [
                {
                    system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
                    code: "active",
                    display: "Active"
                }
            ]
        },

        subject: {
            reference: `Patient/${fhirPatientId}`
        },

        code: {
            text: medicalCondition.name
        }
    };

    if (medicalCondition.diagnosedAt) {
        condition.onsetDateTime = new Date(
            medicalCondition.diagnosedAt
        ).toISOString();
    }

    if (medicalCondition.notes) {
        condition.note = [
            {
                text: medicalCondition.notes
            }
        ];
    }

    return condition;
};

module.exports = {
    mapMedicalConditionToFHIR
};
