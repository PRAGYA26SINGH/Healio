
const MedicalProfile = require("../models/MedicalProfile");

// CREATE MEDICAL PROFILE
const createMedicalProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const existingProfile = await MedicalProfile.findOne({
            user: userId
        });

        if (existingProfile) {
            return res.status(409).json({
                success: false,
                message: "Medical profile already exists"
            });
        }

        const medicalProfile = await MedicalProfile.create({
            user: userId,
            dateOfBirth: req.body.dateOfBirth,
            gender: req.body.gender,
            bloodGroup: req.body.bloodGroup,
            emergencyContact: req.body.emergencyContact,
            medicalConditions: req.body.medicalConditions || [],
            allergies: req.body.allergies || [],
            surgeries: req.body.surgeries || []
        });

        return res.status(201).json({
            success: true,
            message: "Medical profile created successfully",
            profile: medicalProfile
        });

    } catch (error) {
        console.error("Create medical profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating medical profile"
        });
    }
};


// GET PATIENT MEDICAL PROFILE
const getMedicalProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const medicalProfile = await MedicalProfile.findOne({
            user: userId
        }).populate("user", "name email");

        if (!medicalProfile) {
            return res.status(404).json({
                success: false,
                message: "Medical profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Medical profile fetched successfully",
            profile: medicalProfile
        });

    } catch (error) {
        console.error("Get medical profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching medical profile"
        });
    }
};


// UPDATE PATIENT MEDICAL PROFILE
const updateMedicalProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const updatedProfile = await MedicalProfile.findOneAndUpdate(
            { user: userId },
            {
                $set: {
                    dateOfBirth: req.body.dateOfBirth,
                    gender: req.body.gender,
                    bloodGroup: req.body.bloodGroup,
                    emergencyContact: req.body.emergencyContact,
                    medicalConditions: req.body.medicalConditions,
                    allergies: req.body.allergies,
                    surgeries: req.body.surgeries
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedProfile) {
            return res.status(404).json({
                success: false,
                message: "Medical profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Medical profile updated successfully",
            profile: updatedProfile
        });

    } catch (error) {
        console.error("Update medical profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating medical profile"
        });
    }
};


// DELETE PATIENT MEDICAL PROFILE
const deleteMedicalProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const deletedProfile = await MedicalProfile.findOneAndDelete({
            user: userId
        });

        if (!deletedProfile) {
            return res.status(404).json({
                success: false,
                message: "Medical profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Medical profile deleted successfully"
        });

    } catch (error) {
        console.error("Delete medical profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting medical profile"
        });
    }
};


// EXPORT ALL CONTROLLERS
module.exports = {
    createMedicalProfile,
    getMedicalProfile,
    updateMedicalProfile,
    deleteMedicalProfile
};
