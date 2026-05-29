// infrastructure/media/upload.service.ts

import type { Express } from "express";
import fs from "fs/promises";
import sharp from "sharp";

import { MediaValidator } from "./media.service.js";
import { CloudinaryService } from "./cloudinary.service.js";

export class UploadService {

    // ─────────────────────────────
    // IMAGE
    // ─────────────────────────────
    static async uploadImage(file: Express.Multer.File): Promise<string> {

        const buffer = await fs.readFile(file.path);

        await MediaValidator.validateImage(buffer);

        const optimized = await sharp(buffer)
            .resize({ width: 1280 })
            .webp({ quality: 80 })
            .toBuffer();

        await fs.writeFile(file.path, optimized);

        return CloudinaryService.uploadFile(
            file.path,
            "formations/images",
            "image"
        );
    }

    // ─────────────────────────────
    // VIDEO (ULTRA OPTIMISÉ)
    // ─────────────────────────────
    static async uploadVideo(file: Express.Multer.File): Promise<string> {

        const buffer = await fs.readFile(file.path);

        // light validation only
        await MediaValidator.validateVideo(buffer.subarray(0, 4096));

        return CloudinaryService.uploadFile(
            file.path,
            "formations/videos",
            "video"
        );
    }

    // ─────────────────────────────
    // PDF
    // ─────────────────────────────
    static async uploadPdf(file: Express.Multer.File): Promise<string> {

        const buffer = await fs.readFile(file.path);

        await MediaValidator.validatePdf(buffer);

        return CloudinaryService.uploadFile(
            file.path,
            "formations/pdfs",
            "raw"
        );
    }
}