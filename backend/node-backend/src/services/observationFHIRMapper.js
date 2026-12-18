
const mapObservationToFHIR = (
    observation,
    fhirPatientId
) => {
    if (!observation || !observation._id) {
        throw new Error("Valid observation is required");
    }

    if (!fhirPatientId) {
        throw new Error("FHIR Patient ID is required");
    }

    const observationMappings = {
        blood_pressure: {
            code: "85354-9",
            display: "Blood pressure panel",
            unit: "mmHg",
            unitCode: "mm[Hg]"
        },
        heart_rate: {
            code: "8867-4",
            display: "Heart rate",
            unit: "/min",
            unitCode: "/min"
        },
        body_temperature: {
            code: "8310-5",
            display: "Body temperature",
            unit: "Cel",
            unitCode: "Cel"
        },
        blood_glucose: {
            code: "2345-7",
            display: "Glucose in blood",
            unit: "mg/dL",
            unitCode: "mg/dL"
        },
        oxygen_saturation: {
            code: "59408-5",
            display: "Oxygen saturation in Arterial blood by Pulse oximetry",
            unit: "%",
            unitCode: "%"
        }
    };

    const mapping = observationMappings[
        observation.observationType
    ];

    if (!mapping) {
        throw new Error("Unsupported observation type");
    }

    if (
        observation.observationType === "blood_pressure" &&
        observation.secondaryValue == null
    ) {
        throw new Error(
            "Diastolic blood pressure value is required"
        );
    }

    if (
        observation.observationType === "blood_pressure" &&
        observation.unit !== "mmHg"
    ) {
        throw new Error(
            "Blood pressure must use mmHg"
        );
    }

    if (
        observation.observationType !== "blood_pressure" &&
        observation.unit !== mapping.unit
    ) {
        throw new Error(
            `This observation type must use ${mapping.unit}`
        );
    }

    const fhirObservation = {
        resourceType: "Observation",

        identifier: [
            {
                system: "https://healio.app/identifiers/observation",
                value: observation._id.toString()
            }
        ],

        status: "final",

        category: [
            {
                coding: [
                    {
                        system: "http://terminology.hl7.org/CodeSystem/observation-category",
                        code: "vital-signs",
                        display: "Vital Signs"
                    }
                ]
            }
        ],

        code: {
            coding: [
                {
                    system: "http://loinc.org",
                    code: mapping.code,
                    display: mapping.display
                }
            ],
            text: mapping.display
        },

        subject: {
            reference: `Patient/${fhirPatientId}`
        },

        effectiveDateTime: new Date(
            observation.measuredAt
        ).toISOString()
    };

    if (observation.observationType === "blood_pressure") {
        fhirObservation.component = [
            {
                code: {
                    coding: [
                        {
                            system: "http://loinc.org",
                            code: "8480-6",
                            display: "Systolic blood pressure"
                        }
                    ]
                },
                valueQuantity: {
                    value: observation.value,
                    unit: "mmHg",
                    system: "http://unitsofmeasure.org",
                    code: "mm[Hg]"
                }
            },
            {
                code: {
                    coding: [
                        {
                            system: "http://loinc.org",
                            code: "8462-4",
                            display: "Diastolic blood pressure"
                        }
                    ]
                },
                valueQuantity: {
                    value: observation.secondaryValue,
                    unit: "mmHg",
                    system: "http://unitsofmeasure.org",
                    code: "mm[Hg]"
                }
            }
        ];
    } else {
        fhirObservation.valueQuantity = {
            value: observation.value,
            unit: mapping.unit,
            system: "http://unitsofmeasure.org",
            code: mapping.unitCode
        };
    }

    if (observation.notes) {
        fhirObservation.note = [
            {
                text: observation.notes
            }
        ];
    }

    return fhirObservation;
};

module.exports = {
    mapObservationToFHIR
};
