
const axios = require("axios");

const FHIR_BASE_URL = process.env.FHIR_BASE_URL;

if (!FHIR_BASE_URL) {
    throw new Error("FHIR_BASE_URL is missing from environment variables");
}

// Centralized HTTP client for communicating with HAPI FHIR
const fhirClient = axios.create({
    baseURL: FHIR_BASE_URL,
    timeout: 10000,
    headers: {
        Accept: "application/fhir+json",
        "Content-Type": "application/fhir+json"
    }
});

// Fetch FHIR server capabilities
const getCapabilityStatement = async () => {
    try {
        const response = await fhirClient.get("/metadata");
        return response.data;
    } catch (error) {
        console.error(
            "FHIR server communication failed:",
            error.response?.data || error.message
        );

        throw new Error("Unable to communicate with FHIR server");
    }
};

module.exports = {
    fhirClient,
    getCapabilityStatement
};
