
const mapMedicalRecordToDocumentReference = (
    medicalRecord,
    fhirPatientId
) => {
    if (!medicalRecord || !medicalRecord._id) {
        throw new Error("Valid medical record is required");
    }

    if (!fhirPatientId) {
        throw new Error("FHIR Patient ID is required");
    }

    const recordTypeMapping = {
        lab_report: "Laboratory report",
        prescription: "Prescription",
        discharge_summary: "Discharge summary",
        imaging_report: "Imaging report",
        consultation: "Consultation report",
        other: "Other medical document"
    };

    const documentReference = {
        resourceType: "DocumentReference",

        identifier: [
            {
                system: "https://healio.app/identifiers/medical-record",
                value: medicalRecord._id.toString()
            }
        ],

        status: "current",

        type: {
            coding: [
                {
                    system: "https://healio.app/codes/medical-record-type",
                    code: medicalRecord.recordType,
                    display: recordTypeMapping[medicalRecord.recordType]
                }
            ],
            text: recordTypeMapping[medicalRecord.recordType]
        },

        subject: {
            reference: `Patient/${fhirPatientId}`
        },

        date: new Date(
            medicalRecord.recordDate || medicalRecord.createdAt
        ).toISOString(),

        description: medicalRecord.description || medicalRecord.title,

        content: [
            {
                attachment: {
                    contentType: medicalRecord.mimeType,
                    title: medicalRecord.originalFileName,
                    size: medicalRecord.fileSize
                }
            }
        ]
    };

    return documentReference;
};

module.exports = {
    mapMedicalRecordToDocumentReference
};
