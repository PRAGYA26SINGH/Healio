
const express = require("express");
const router = express.Router();

const { registerPatient } = require("../controllers/authController");

// Patient registration route
router.post("/register", registerPatient);

module.exports = router;
