


const express = require("express");
const router = express.Router();

const {
    registerPatient,
    loginPatient
} = require("../controllers/authController");

// Patient Registration
router.post("/register", registerPatient);

// Patient Login
router.post("/login", loginPatient);

module.exports = router;
