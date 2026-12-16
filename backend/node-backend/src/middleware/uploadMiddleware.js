
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// Private storage directory for medical documents
const uploadDirectory = path.join(
    __dirname,
    "../../uploads/medical-records"
);

// Create the directory if it doesn't exist
fs.mkdirSync(uploadDirectory, { recursive: true });

// Configure disk storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const uniqueFileName =
            crypto.randomUUID() + extension;

        cb(null, uniqueFileName);
    }
});

// Allowed file types
const allowedMimeTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png"
];

const allowedExtensions = [
    ".pdf",
    ".jpg",
    ".jpeg",
    ".png"
];

// Validate uploaded files
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const isMimeTypeAllowed =
        allowedMimeTypes.includes(file.mimetype);

    const isExtensionAllowed =
        allowedExtensions.includes(extension);

    if (isMimeTypeAllowed && isExtensionAllowed) {
        return cb(null, true);
    }

    return cb(
        new Error("Only PDF, JPG, JPEG and PNG files are allowed.")
    );
};

// Configure Multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,

    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB
    }
});

module.exports = upload;
