
const DiagnosticReport = require("../models/DiagnosticReport");
const Observation = require("../models/Observation");
const MedicalRecord = require("../models/MedicalRecord");

const { syncPatientToFHIR } = require("./patientFHIRService");
const { mapDiagnosticReportToFHIR } = require("./diagnosticReportFHIRMapper");
const { fhirClient } = require("./fhirService");

const syncDiagnosticReportToFHIR = async (
    diagnosticReportId,
    userId
) => {
    // 1. Find the report belonging to the logged-in patient
    const diagnosticReport = await DiagnosticReport.findOne({
        _id: diagnosticReportId,
        user: userId
    });

    if (!diagnosticReport) {
        throw new Error("Diagnostic report not found or access denied");
    }

    // 2. Verify linked observations belong to this patient
    const observations = await Observation.find({
        _id: { $in: diagnosticReport.observations },
        user: userId
    });

    if (
        observations.length !== diagnosticReport.observations.length
    ) {
        throw new Error(
            "One or more linked observations were not found or access denied"
        );
    }

    // 3. Verify every observation has already been synchronized
    const unsyncedObservation = observations.find(
        (observation) => !observation.fhirObservationId
    );

    if (unsyncedObservation) {
        throw new Error(
            "Please synchronize all linked observations before syncing this report"
        );
    }

    // 4. Verify the linked medical record belongs to this patient
    if (diagnosticReport.medicalRecord) {
        const medicalRecord = await MedicalRecord.findOne({
            _id: diagnosticReport.medicalRecord,
            user: userId
        });

        if (!medicalRecord) {
            throw new Error(
                "Linked medical record not found or access denied"
            );
        }
    }

    // 5. Synchronize the patient first
    const patientResult = await syncPatientToFHIR(userId);

    const fhirPatientId = patientResult.fhirPatientId;

    // 6. Collect FHIR Observation IDs
    const fhirObservationIds = observations.map(
        (observation) => observation.fhirObservationId
    );

    // 7. Convert MongoDB report into FHIR DiagnosticReport
    const fhirDiagnosticReport = mapDiagnosticReportToFHIR(
        diagnosticReport,
        fhirPatientId,
        fhirObservationIds
    );

    // 8. Search HAPI FHIR for an existing report
    let existingFHIRId = diagnosticReport.fhirDiagnosticReportId;

    if (!existingFHIRId) {
        const identifier =
            `https://healio.app/identifiers/diagnostic-report|${diagnosticReport._id}`;

        const searchResponse = await fhirClient.get(
            "/DiagnosticReport",
            {
                params: {
                    identifier
                }
            }
        );

        const existingEntries =
            searchResponse.data.entry || [];

        if (existingEntries.length > 0) {
            existingFHIRId =
                existingEntries[0].resource.id;
        }
    }

    // 9. Update existing report or create a new one
    let response;

    if (existingFHIRId) {
        response = await fhirClient.put(
            `/DiagnosticReport/${existingFHIRId}`,
            {
                ...fhirDiagnosticReport,
                id: existingFHIRId
            }
        );
    } else {
        response = await fhirClient.post(
            "/DiagnosticReport",
            fhirDiagnosticReport
        );
    }

    // 10. Verify HAPI returned a resource ID
    if (!response.data || !response.data.id) {
        throw new Error(
            "FHIR DiagnosticReport synchronization failed"
        );
    }

    // 11. Save FHIR ID and synchronization timestamp
    diagnosticReport.fhirDiagnosticReportId =
        response.data.id;

    diagnosticReport.fhirLastSyncedAt = new Date();

    await diagnosticReport.save();

    return {
        fhirDiagnosticReportId: response.data.id,
        fhirPatientId,
        fhirObservationIds,
        versionId: response.data.meta?.versionId || null,
        diagnosticReport: response.data
    };
};

module.exports = {
    syncDiagnosticReportToFHIR
};
