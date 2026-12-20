
const Hospital = require("../models/Hospital");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ==========================================
// 1. HOSPITAL REGISTRATION
// ==========================================

const registerHospital = async (req, res) => {
    try {
        const {
            hospitalName,
            hospitalCode,
            email,
            password,
            phone,
            address
        } = req.body;

        // Validate required fields
        if (
            !hospitalName ||
            !hospitalCode ||
            !email ||
            !password ||
            !phone ||
            !address ||
            !address.street ||
            !address.city ||
            !address.state ||
            !address.country ||
            !address.postalCode
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required hospital details"
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        // Normalize input
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedCode = hospitalCode.trim().toUpperCase();

        // Check existing email or hospital code
        const existingHospital = await Hospital.findOne({
            $or: [
                { email: normalizedEmail },
                { hospitalCode: normalizedCode }
            ]
        });

        if (existingHospital) {
            return res.status(409).json({
                success: false,
                message: "Hospital email or registration code already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create hospital
        const hospital = await Hospital.create({
            hospitalName: hospitalName.trim(),
            hospitalCode: normalizedCode,
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone.trim(),
            address
        });

        // Generate hospital JWT
        const token = jwt.sign(
            {
                id: hospital._id,
                role: "hospital"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        return res.status(201).json({
            success: true,
            message: "Hospital registered successfully",
            token,
            hospital: {
                id: hospital._id,
                hospitalName: hospital.hospitalName,
                hospitalCode: hospital.hospitalCode,
                email: hospital.email,
                role: "hospital"
            }
        });

    } catch (error) {
        console.error("Hospital registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during hospital registration"
        });
    }
};


// ==========================================
// 2. HOSPITAL LOGIN
// ==========================================

const loginHospital = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password"
            });
        }

        // Find hospital and include password
        const hospital = await Hospital.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!hospital) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Check hospital status
        if (hospital.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Hospital account is not active"
            });
        }

        // Verify password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            hospital.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                id: hospital._id,
                role: "hospital"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Hospital login successful",
            token,
            hospital: {
                id: hospital._id,
                hospitalName: hospital.hospitalName,
                hospitalCode: hospital.hospitalCode,
                email: hospital.email,
                role: "hospital"
            }
        });

    } catch (error) {
        console.error("Hospital login error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during hospital login"
        });
    }
};


// ==========================================
// 3. EXPORT CONTROLLERS
// ==========================================

module.exports = {
    registerHospital,
    loginHospital
};
