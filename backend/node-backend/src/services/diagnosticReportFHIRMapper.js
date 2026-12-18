
const mapDiagnosticReportToFHIR = (
    diagnosticReport,
    fhirPatientId,
    fhirObservationIds = []
) => {
    if (!diagnosticReport || !diagnosticReport._id) {
        throw new Error("Valid diagnostic report is required");
    }

    if (!fhirPatientId) {
        throw new Error("FHIR Patient ID is required");
    }

    const categoryMappings = {
        laboratory: "LAB",
        radiology: "RAD",
        pathology: "PAT",
        other: "OTH"
    };

    const categoryCode = categoryMappings[
        diagnosticReport.category
    ];

    if (!categoryCode) {
        throw new Error("Invalid diagnostic report category");
    }

    const fhirDiagnosticReport = {
        resourceType: "DiagnosticReport",

        identifier: [
            {
                system: "https://healio.app/identifiers/diagnostic-report",
                value: diagnosticReport._id.toString()
            }
        ],

        status: diagnosticReport.status,

        category: [
            {
                coding: [
                    {
                        system: "http://terminology.hl7.org/CodeSystem/v2-0074",
                        code: categoryCode,
                        display: diagnosticReport.category
                    }
                ]
            }
        ],

        code: {
            text: diagnosticReport.reportName
        },

        subject: {
            reference: `Patient/${fhirPatientId}`
        },

        issued: new Date(
            diagnosticReport.issuedAt
        ).toISOString()
    };

    if (fhirObservationIds.length > 0) {
        fhirDiagnosticReport.result = fhirObservationIds.map(
            (observationId) => ({
                reference: `Observation/${observationId}`
            })
        );
    }

    if (diagnosticReport.conclusion) {
        fhirDiagnosticReport.conclusion =
            diagnosticReport.conclusion;
    }

    return fhirDiagnosticReport;
};

module.exports = {
    mapDiagnosticReportToFHIR
};
