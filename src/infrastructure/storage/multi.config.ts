import multer from "multer";

const storage = multer.memoryStorage();

export const upload = multer({

    storage,

    limits: {
        fileSize: 50 * 1024 * 1024
    },

    fileFilter(req, file, cb) {

        const allowedMimeTypes = [

            "image/png",
            "image/jpeg",
            "image/webp",

            "application/pdf",

            "video/mp4",
            "video/webm"
        ];

        if (
            !allowedMimeTypes.includes(
                file.mimetype
            )
        ) {

            return cb(
                new Error("Invalid file type")
            );
        }

        cb(null, true);
    }
});