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

  static async uploadImage(
    file: Express.Multer.File
  ): Promise<string> {

    const buffer = await fs.readFile(
      file.path
    );

    await MediaValidator.validateImage(
      buffer
    );

    const optimized = await sharp(buffer)
      .resize({
        width: 1280,
        withoutEnlargement: true
      })
      .webp({
        quality: 80
      })
      .toBuffer();

    await fs.writeFile(
      file.path,
      optimized
    );

    const url =
      await CloudinaryService.uploadFile(
        file.path,
        "formations/images",
        "image"
      );

    await fs.unlink(file.path);

    return url;
  }

  // ─────────────────────────────
  // VIDEO
  // ─────────────────────────────

  static async uploadVideo(
    file: Express.Multer.File
  ): Promise<string> {

    const buffer = await fs.readFile(
      file.path
    );

    await MediaValidator.validateVideo(
      buffer.subarray(0, 4096)
    );

    const url =
      await CloudinaryService.uploadFile(
        file.path,
        "formations/videos",
        "video"
      );

    await fs.unlink(file.path);

    return url;
  }

  // ─────────────────────────────
  // PDF - CORRIGÉ
  // ─────────────────────────────

  static async uploadPdf(
    file: Express.Multer.File
  ): Promise<string> {

    const buffer = await fs.readFile(
      file.path
    );

    await MediaValidator.validatePdf(
      buffer
    );

    // ✅ CORRECTION : Utiliser 'image' au lieu de 'auto' pour les PDF
    const url =
      await CloudinaryService.uploadFile(
        file.path,
        "formations/pdfs",
        "image"  // ← Changé de 'auto' à 'image'
      );

    await fs.unlink(file.path);

    return url;
  }
}