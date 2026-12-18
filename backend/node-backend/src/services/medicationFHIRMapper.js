
const mapMedicationToFHIR = (
    medication,
    fhirPatientId
) => {
    if (!medication || !medication._id) {
        throw new Error("Valid medication is required");
    }

    if (!fhirPatientId) {
        throw new Error("FHIR Patient ID is required");
    }

    const routeMappings = {
        oral: "26643006",
        intravenous: "47625008",
        intramuscular: "78421000",
        subcutaneous: "34206005",
        topical: "6064005",
        inhalation: "447694001",
        other: null
    };

    const fhirMedicationRequest = {
        resourceType: "MedicationRequest",

        identifier: [
            {
                system: "https://healio.app/identifiers/medication",
                value: medication._id.toString()
            }
        ],

        status: "active",
        intent: "order",

        medicationCodeableConcept: {
            text: medication.medicationName
        },

        subject: {
            reference: `Patient/${fhirPatientId}`
        },

        authoredOn: new Date(
            medication.prescribedAt
        ).toISOString(),

        dosageInstruction: [
            {
                text: medication.dosage + " - " + medication.frequency
            }
        ],

        dispenseRequest: {
            quantity: {
                value: medication.quantity,
                unit: "units",
                system: "http://unitsofmeasure.org",
                code: "1"
            },

            expectedSupplyDuration: {
                value: medication.durationDays,
                unit: "days",
                system: "http://unitsofmeasure.org",
                code: "d"
            }
        }
    };

    // Add route coding when a standard mapping exists
    if (routeMappings[medication.route]) {
        fhirMedicationRequest.dosageInstruction[0].route = {
            coding: [
                {
                    system: "http://snomed.info/sct",
                    code: routeMappings[medication.route]
                }
            ],
            text: medication.route
        };
    } else {
        fhirMedicationRequest.dosageInstruction[0].route = {
            text: medication.route
        };
    }

    if (medication.instructions) {
        fhirMedicationRequest.dosageInstruction[0].patientInstruction =
            medication.instructions;
    }

    if (medication.prescribedBy) {
        fhirMedicationRequest.requester = {
            display: medication.prescribedBy
        };
    }

    return fhirMedicationRequest;
};

module.exports = {
    mapMedicationToFHIR
};
