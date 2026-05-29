

import { fileTypeFromFile } from "file-type";

export class MediaValidator {

    static async validateImage(buffer: Buffer) {
        const type = await fileTypeFromBuffer(buffer);

        if (!type) throw new Error("Invalid image");

        const allowed = ["image/png", "image/jpeg", "image/webp"];

        if (!allowed.includes(type.mime)) {
            throw new Error("Unsupported image format");
        }
    }

    static async validateVideo(buffer: Buffer) {
        const type = await fileTypeFromBuffer(buffer);

        const allowed = ["video/mp4", "video/webm"];

        if (!type || !allowed.includes(type.mime)) {
            throw new Error("Unsupported video format");
        }
    }

    static async validatePdf(buffer: Buffer) {
        const type = await fileTypeFromBuffer(buffer);

        if (type?.mime !== "application/pdf") {
            throw new Error("Invalid PDF");
        }
    }
}