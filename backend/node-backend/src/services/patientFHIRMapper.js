
const mapPatientToFHIR = (user, medicalProfile) => {
    if (!user || !user._id) {
        throw new Error("Valid patient user is required");
    }

    const patient = {
        resourceType: "Patient",

        identifier: [
            {
                system: "https://healio.app/identifiers/patient",
                value: user._id.toString()
            }
        ],

        active: true,

        name: [
            {
                use: "official",
                text: user.name
            }
        ],

        telecom: [
            {
                system: "email",
                value: user.email,
                use: "home"
            }
        ]
    };

    if (medicalProfile) {
        if (medicalProfile.dateOfBirth) {
            patient.birthDate = new Date(
                medicalProfile.dateOfBirth
            ).toISOString().split("T")[0];
        }

        const genderMapping = {
            male: "male",
            female: "female",
            other: "other",
            unknown: "unknown"
        };

        if (medicalProfile.gender) {
            const normalizedGender =
                medicalProfile.gender.toLowerCase().trim();

            if (genderMapping[normalizedGender]) {
                patient.gender = genderMapping[normalizedGender];
            }
        }
    }

    return patient;
};

module.exports = {
    mapPatientToFHIR
};
