import { fileTypeFromBuffer }
from "file-type";

export class MediaValidator {

    static async validateImage(
        buffer: Buffer
    ) {

        const type =
            await fileTypeFromBuffer(buffer);

        if (!type) {

            throw new Error(
                "Unknown image type"
            );
        }

        const allowed = [

            "image/png",
            "image/jpeg",
            "image/jpg",
            "image/webp",
            "image/svg"
        ];

        if (
            !allowed.includes(type.mime)
        ) {

            throw new Error(
                "Invalid image"
            );
        }
    }

    static async validatePdf(
        buffer: Buffer
    ) {

        const type =
            await fileTypeFromBuffer(buffer);

        if (
            type?.mime !==
            "application/pdf"
        ) {

            throw new Error(
                "Invalid PDF"
            );
        }
    }

    static async validateVideo(
        buffer: Buffer
    ) {

        const type =
            await fileTypeFromBuffer(buffer);

        const allowed = [

            "video/mp4",
            "video/webm"
        ];

        if (
            !type ||
            !allowed.includes(type.mime)
        ) {

            throw new Error(
                "Invalid video"
            );
        }
    }
}