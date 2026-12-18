
const { getCapabilityStatement } = require("../services/fhirService");

// Check HAPI FHIR server connectivity
const checkFHIRConnection = async (req, res) => {
    try {
        const capabilityStatement = await getCapabilityStatement();

        return res.status(200).json({
            success: true,
            message: "Successfully connected to HAPI FHIR server",
            fhirVersion: capabilityStatement.fhirVersion,
            serverName: capabilityStatement.software?.name || "HAPI FHIR"
        });

    } catch (error) {
        console.error("FHIR connection check failed:", error.message);

        return res.status(503).json({
            success: false,
            message: "FHIR server is currently unavailable"
        });
    }
};

module.exports = {
    checkFHIRConnection
};
