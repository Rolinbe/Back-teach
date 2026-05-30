// infrastructure/media/media.service.ts

import { fileTypeFromBuffer } from "file-type";

export class MediaValidator {

  static async validateImage(
    buffer: Buffer
  ): Promise<void> {

    const type = await fileTypeFromBuffer(buffer);

    if (!type) {
      throw new Error("Unknown image type");
    }

    const allowed = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
      "image/svg+xml"
    ];

    if (!allowed.includes(type.mime)) {
      throw new Error(
        `Unsupported image format: ${type.mime}`
      );
    }
  }

  static async validateVideo(
    buffer: Buffer
  ): Promise<void> {

    const type = await fileTypeFromBuffer(buffer);

    if (!type) {
      throw new Error("Unknown video type");
    }

    const allowed = [
      "video/mp4",
      "video/webm"
    ];

    if (!allowed.includes(type.mime)) {
      throw new Error(
        `Unsupported video format: ${type.mime}`
      );
    }
  }

  static async validatePdf(
    buffer: Buffer
  ): Promise<void> {

    const type = await fileTypeFromBuffer(buffer);

    if (
      !type ||
      type.mime !== "application/pdf"
    ) {
      throw new Error("Invalid PDF");
    }
  }
}