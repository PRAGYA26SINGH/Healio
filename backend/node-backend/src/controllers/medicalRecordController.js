
const MedicalRecord = require("../models/MedicalRecord");
const mongoose = require("mongoose");
const fs = require("fs/promises");
const path = require("path");

const uploadDirectory = path.resolve(
    __dirname,
    "../../uploads/medical-records"
);

const allowedMimeTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png"
];

const allowedRecordTypes = [
    "lab_report",
    "prescription",
    "discharge_summary",
    "imaging_report",
    "consultation",
    "other"
];

// UPLOAD MEDICAL RECORD
const uploadMedicalRecord = async (req, res) => {
    try {
        const userId = req.user.id;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a medical document"
            });
        }

        const { fileTypeFromFile } = await import("file-type");
        const detectedFileType = await fileTypeFromFile(req.file.path);

        const allowedFileTypes = {
            ".pdf": "application/pdf",
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".png": "image/png"
        };

        const extension = path.extname(
            req.file.originalname
        ).toLowerCase();

        const expectedMimeType = allowedFileTypes[extension];

        const isValidFile =
            detectedFileType &&
            expectedMimeType &&
            detectedFileType.mime === expectedMimeType &&
            req.file.mimetype === expectedMimeType;

        if (!isValidFile) {
            await fs.unlink(req.file.path).catch(() => {});

            return res.status(400).json({
                success: false,
                message: "Invalid file content. Please upload a genuine PDF, JPG or PNG file."
            });
        }

        const {
            title,
            recordType,
            hospitalName,
            recordDate,
            description
        } = req.body;

        if (!title || !recordType) {
            await fs.unlink(req.file.path).catch(() => {});

            return res.status(400).json({
                success: false,
                message: "Title and record type are required"
            });
        }

        const medicalRecord = await MedicalRecord.create({
            user: userId,
            title,
            recordType,
            hospitalName,
            recordDate,
            description,
            fileName: req.file.filename,
            originalFileName: req.file.originalname,
            filePath: `medical-records/${req.file.filename}`,
            mimeType: detectedFileType.mime,
            fileSize: req.file.size
        });

        return res.status(201).json({
            success: true,
            message: "Medical record uploaded successfully",
            record: medicalRecord
        });

    } catch (error) {
        console.error("Upload medical record error:", error);

        if (req.file) {
            await fs.unlink(req.file.path).catch(() => {});
        }

        return res.status(500).json({
            success: false,
            message: "Server error while uploading medical record"
        });
    }
};

// GET ALL PATIENT MEDICAL RECORDS
const getMedicalRecords = async (req, res) => {
    try {
        const medicalRecords = await MedicalRecord.find({
            user: req.user.id
        }).sort({ recordDate: -1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Medical records fetched successfully",
            count: medicalRecords.length,
            records: medicalRecords
        });

    } catch (error) {
        console.error("Get medical records error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching medical records"
        });
    }
};

// UPDATE MEDICAL RECORD METADATA
const updateMedicalRecord = async (req, res) => {
    try {
        const { recordId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(recordId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid medical record ID"
            });
        }

        const allowedFields = [
            "title",
            "recordType",
            "hospitalName",
            "recordDate",
            "description"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update"
            });
        }

        if (
            updates.recordType !== undefined &&
            !allowedRecordTypes.includes(updates.recordType)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid medical record type"
            });
        }

        if (updates.recordDate !== undefined) {
            const parsedDate = new Date(updates.recordDate);

            if (Number.isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid record date"
                });
            }

            updates.recordDate = parsedDate;
        }

        const updatedRecord = await MedicalRecord.findOneAndUpdate(
            {
                _id: recordId,
                user: req.user.id
            },
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedRecord) {
            return res.status(404).json({
                success: false,
                message: "Medical record not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Medical record updated successfully",
            record: updatedRecord
        });

    } catch (error) {
        console.error("Update medical record error:", error);

        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while updating medical record"
        });
    }
};

// FIND AND VERIFY PATIENT'S MEDICAL RECORD
const findPatientRecord = async (recordId, userId) => {
    if (!mongoose.Types.ObjectId.isValid(recordId)) {
        return null;
    }

    const record = await MedicalRecord.findOne({
        _id: recordId,
        user: userId
    });

    if (!record) {
        return null;
    }

    if (
        !record.fileName ||
        path.basename(record.fileName) !== record.fileName
    ) {
        throw new Error("Invalid stored file name");
    }

    if (!allowedMimeTypes.includes(record.mimeType)) {
        throw new Error("Unsupported stored file type");
    }

    const filePath = path.resolve(uploadDirectory, record.fileName);

    if (!filePath.startsWith(uploadDirectory + path.sep)) {
        throw new Error("Invalid file path");
    }

    const fileStats = await fs.stat(filePath);

    if (!fileStats.isFile()) {
        throw new Error("Stored document is not a file");
    }

    return { record, filePath };
};

// VIEW MEDICAL DOCUMENT
const viewMedicalRecord = async (req, res) => {
    try {
        const result = await findPatientRecord(
            req.params.recordId,
            req.user.id
        );

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Medical record not found"
            });
        }

        return res.sendFile(result.filePath, {
            headers: {
                "Content-Type": result.record.mimeType,
                "Content-Disposition": "inline",
                "X-Content-Type-Options": "nosniff",
                "Cache-Control": "private, no-store"
            }
        }, (error) => {
            if (error && !res.headersSent) {
                console.error("View medical record error:", error);

                res.status(500).json({
                    success: false,
                    message: "Unable to display medical document"
                });
            }
        });

    } catch (error) {
        console.error("View medical record error:", error);

        if (error.code === "ENOENT") {
            return res.status(404).json({
                success: false,
                message: "Medical document file not found"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while viewing medical document"
        });
    }
};

// DOWNLOAD MEDICAL DOCUMENT
const downloadMedicalRecord = async (req, res) => {
    try {
        const result = await findPatientRecord(
            req.params.recordId,
            req.user.id
        );

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Medical record not found"
            });
        }

        const safeFileName = path.basename(
            result.record.originalFileName || "medical-record"
        );

        return res.download(
            result.filePath,
            safeFileName,
            {
                headers: {
                    "X-Content-Type-Options": "nosniff",
                    "Cache-Control": "private, no-store"
                }
            },
            (error) => {
                if (error && !res.headersSent) {
                    console.error("Download medical record error:", error);

                    res.status(500).json({
                        success: false,
                        message: "Unable to download medical document"
                    });
                }
            }
        );

    } catch (error) {
        console.error("Download medical record error:", error);

        if (error.code === "ENOENT") {
            return res.status(404).json({
                success: false,
                message: "Medical document file not found"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while downloading medical document"
        });
    }
};

// DELETE MEDICAL RECORD
const deleteMedicalRecord = async (req, res) => {
    try {
        const { recordId } = req.params;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(recordId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid medical record ID"
            });
        }

        // Find record belonging to the logged-in patient
        const record = await MedicalRecord.findOne({
            _id: recordId,
            user: userId
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Medical record not found"
            });
        }

        // Validate stored filename before deleting
        if (
            !record.fileName ||
            path.basename(record.fileName) !== record.fileName
        ) {
            return res.status(500).json({
                success: false,
                message: "Invalid stored file name"
            });
        }

        const filePath = path.resolve(
            uploadDirectory,
            record.fileName
        );

        if (!filePath.startsWith(uploadDirectory + path.sep)) {
            return res.status(500).json({
                success: false,
                message: "Invalid file path"
            });
        }

        // Delete database record first
        await MedicalRecord.deleteOne({
            _id: recordId,
            user: userId
        });

        // Delete physical file
        try {
            await fs.unlink(filePath);
        } catch (fileError) {
            console.error(
                "Medical document file deletion error:",
                fileError.message
            );

            return res.status(500).json({
                success: false,
                message: "Record deleted from database, but its file could not be deleted"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Medical record and associated file deleted successfully"
        });

    } catch (error) {
        console.error("Delete medical record error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting medical record"
        });
    }
};


module.exports = {
    uploadMedicalRecord,
    getMedicalRecords,
    updateMedicalRecord,
    deleteMedicalRecord,
    viewMedicalRecord,
    downloadMedicalRecord
};