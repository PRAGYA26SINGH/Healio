
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/authMiddleware");

const {
    createConsentRequest,
    getPatientConsentRequests,
    respondToConsentRequest,
    revokeConsent,
    getHospitalConsentRequests
} = require("../controllers/patientConsentController");

// Hospital creates a consent request
router.post(
    "/request",
    protect,
    authorizeRoles("hospital"),
    createConsentRequest
);

// Patient views incoming consent requests
router.get(
    "/my-requests",
    protect,
    authorizeRoles("patient"),
    getPatientConsentRequests
);

// Patient approves or rejects a request
router.patch(
    "/:consentId/respond",
    protect,
    authorizeRoles("patient"),
    respondToConsentRequest
);

// Patient revokes approved consent
router.patch(
    "/:consentId/revoke",
    protect,
    authorizeRoles("patient"),
    revokeConsent
);

// Hospital views its consent request history
router.get(
    "/hospital-requests",
    protect,
    authorizeRoles("hospital"),
    getHospitalConsentRequests
);

module.exports = router;
