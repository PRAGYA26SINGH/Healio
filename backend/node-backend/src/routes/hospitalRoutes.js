
const express = require("express");
const router = express.Router();

const {
    registerHospital,
    loginHospital
} = require("../controllers/hospitalController");

const protect = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/authMiddleware");

// Hospital registration
router.post("/register", registerHospital);

// Hospital login
router.post("/login", loginHospital);

// Hospital-only protected test route
router.get(
    "/protected",
    protect,
    authorizeRoles("hospital"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Hospital authentication and authorization successful.",
            hospital: req.user
        });
    }
);

module.exports = router;
