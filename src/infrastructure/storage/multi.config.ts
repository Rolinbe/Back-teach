// infrastructure/storage/multer.config.ts

import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = path.resolve("tmp/uploads");

// create folder safe
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

export const upload = multer({
    storage: multer.diskStorage({
        destination(req, file, cb) {
            cb(null, uploadDir);
        },

        filename(req, file, cb) {
            const unique =
                Date.now() + "-" + Math.round(Math.random() * 1e9);

            const safeName = file.originalname.replace(/\s+/g, "-");

            cb(null, `${unique}-${safeName}`);
        }
    }),

    limits: {
        fileSize: 1024 * 1024 * 1024, // 1GB
        files: 2
    },

    fileFilter(req, file, cb) {
        const allowed = [
            "image/png",
            "image/jpeg",
            "image/webp",
            "image/jpg",
            "video/mp4",
            "video/webm",
            "application/pdf"
        ];

        if (!allowed.includes(file.mimetype)) {
            return cb(new Error(`Unsupported file type: ${file.mimetype}`));
        }

        cb(null, true);
    }
});