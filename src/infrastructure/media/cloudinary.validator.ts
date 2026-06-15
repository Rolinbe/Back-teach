// src/infrastructure/media/cloudinary.validator.ts
import { cloudinary, uploadBuffer } from "../storage/cloudinary.service.js";
import type { UploadApiOptions, UploadApiResponse } from "cloudinary";

export interface CloudinaryUploadResult {
    url: string;
    secureUrl: string;
    publicId: string;
    format: string;
    bytes: number;
    width?: number;
    height?: number;
    duration?: number;
}

export class CloudinaryValidator {
    // ─────────────────────────────────────────────
    // EXTENSIONS AUTORISÉES
    // ─────────────────────────────────────────────
    private static readonly IMAGE_EXT = ["jpg", "jpeg", "png", "webp", "svg", "gif"];
    private static readonly VIDEO_EXT = ["mp4", "webm", "mov", "ogg", "avi"];
    private static readonly PDF_EXT = ["pdf"];
    private static readonly DOCUMENT_EXT = ["pdf", "ppt", "pptx", "odp", "doc", "docx"];
    private static readonly AUDIO_EXT = ["mp3", "wav", "ogg", "m4a", "aac", "flac"];

    // TAILLES MAXIMUM (en bytes)
    private static readonly MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB
    private static readonly MAX_VIDEO_SIZE = 500 * 1024 * 1024; // 500 MB
    private static readonly MAX_PDF_SIZE = 50 * 1024 * 1024; // 50 MB
    private static readonly MAX_AUDIO_SIZE = 100 * 1024 * 1024; // 100 MB

    // ─────────────────────────────────────────────
    // UPLOAD VERS CLOUDINARY
    // ─────────────────────────────────────────────

    public static async upload(
        filePath: string,
        options?: UploadApiOptions
    ): Promise<CloudinaryUploadResult> {
        try {
            const result = await cloudinary.uploader.upload(filePath, {
                folder: "teach_platform",
                use_filename: true,
                unique_filename: true,
                ...options,
            });
            return this.mapToUploadResult(result);
        } catch (error) {
            throw new Error(`Upload failed: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    }

    public static async uploadBufferFile(
        buffer: Buffer,
        options?: UploadApiOptions
    ): Promise<CloudinaryUploadResult> {
        try {
            const result = await uploadBuffer(buffer, {
                folder: "teach_platform",
                use_filename: true,
                unique_filename: true,
                ...options,
            });
            return this.mapToUploadResult(result);
        } catch (error) {
            throw new Error(`Upload failed: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    }

    private static mapToUploadResult(result: UploadApiResponse): CloudinaryUploadResult {
        return {
            url: result.url,
            secureUrl: result.secure_url,
            publicId: result.public_id,
            format: result.format,
            bytes: result.bytes,
            width: result.width,
            height: result.height,
            duration: result.duration,
        };
    }

    public static async uploadImage(
        file: string | Buffer,
        options?: UploadApiOptions
    ): Promise<CloudinaryUploadResult> {
        const isBuffer = file instanceof Buffer;
        const uploadOptions = {
            resource_type: "image" as const,
            allowed_formats: this.IMAGE_EXT,
            ...options,
        };
        
        if (isBuffer) {
            return this.uploadBufferFile(file as Buffer, uploadOptions);
        }
        return this.upload(file as string, uploadOptions);
    }

    public static async uploadVideo(
        file: string | Buffer,
        options?: UploadApiOptions
    ): Promise<CloudinaryUploadResult> {
        const isBuffer = file instanceof Buffer;
        const uploadOptions = {
            resource_type: "video" as const,
            allowed_formats: this.VIDEO_EXT,
            eager: [
                { width: 640, height: 360, crop: "pad" },
                { width: 1280, height: 720, crop: "pad" }
            ],
            ...options,
        };
        
        if (isBuffer) {
            return this.uploadBufferFile(file as Buffer, uploadOptions);
        }
        return this.upload(file as string, uploadOptions);
    }

    public static async uploadPdf(
        file: string | Buffer,
        options?: UploadApiOptions
    ): Promise<CloudinaryUploadResult> {
        const isBuffer = file instanceof Buffer;
        const uploadOptions = {
            resource_type: "auto" as const,
            allowed_formats: this.PDF_EXT,
            ...options,
        };
        
        if (isBuffer) {
            return this.uploadBufferFile(file as Buffer, uploadOptions);
        }
        return this.upload(file as string, uploadOptions);
    }

    public static async uploadDocument(
        file: string | Buffer,
        options?: UploadApiOptions
    ): Promise<CloudinaryUploadResult> {
        const isBuffer = file instanceof Buffer;
        const uploadOptions = {
            resource_type: "auto" as const,
            allowed_formats: this.DOCUMENT_EXT,
            ...options,
        };
        
        if (isBuffer) {
            return this.uploadBufferFile(file as Buffer, uploadOptions);
        }
        return this.upload(file as string, uploadOptions);
    }

    public static async uploadAudio(
        file: string | Buffer,
        options?: UploadApiOptions
    ): Promise<CloudinaryUploadResult> {
        const isBuffer = file instanceof Buffer;
        const uploadOptions = {
            resource_type: "video" as const,
            allowed_formats: this.AUDIO_EXT,
            ...options,
        };
        
        if (isBuffer) {
            return this.uploadBufferFile(file as Buffer, uploadOptions);
        }
        return this.upload(file as string, uploadOptions);
    }

    // ─────────────────────────────────────────────
    // SUPPRESSION
    // ─────────────────────────────────────────────

    public static async delete(publicId: string): Promise<boolean> {
        try {
            const result = await cloudinary.uploader.destroy(publicId);
            return result.result === "ok";
        } catch (error) {
            console.error("Delete error:", error);
            return false;
        }
    }

    public static async deleteMany(publicIds: string[]): Promise<boolean[]> {
        const results = await Promise.all(publicIds.map(id => this.delete(id)));
        return results;
    }

    // ─────────────────────────────────────────────
    // OBTENTION D'URL OPTIMISÉES
    // ─────────────────────────────────────────────

    public static getOptimizedImageUrl(publicId: string, options?: {
        width?: number;
        height?: number;
        quality?: number;
        format?: "jpg" | "png" | "webp" | "auto";
        crop?: "fill" | "fit" | "thumb" | "scale";
    }): string {
        return cloudinary.url(publicId, {
            resource_type: "image",
            width: options?.width,
            height: options?.height,
            quality: options?.quality || "auto",
            fetch_format: options?.format || "auto",
            crop: options?.crop || "limit",
        });
    }

    public static getOptimizedVideoUrl(publicId: string, options?: {
        width?: number;
        height?: number;
        quality?: number;
        startOffset?: number;
        duration?: number;
    }): string {
        return cloudinary.url(publicId, {
            resource_type: "video",
            width: options?.width,
            height: options?.height,
            quality: options?.quality || "auto",
            start_offset: options?.startOffset,
            duration: options?.duration,
        });
    }

    public static getVideoThumbnail(publicId: string, options?: {
        width?: number;
        height?: number;
        startOffset?: number;
    }): string {
        return cloudinary.url(publicId, {
            resource_type: "video",
            width: options?.width || 640,
            height: options?.height || 360,
            start_offset: options?.startOffset || 0,
            format: "jpg",
        });
    }

    // ─────────────────────────────────────────────
    // VALIDATION - MÉTHODES PRIVÉES
    // ─────────────────────────────────────────────

    private static isCloudinaryUrl(url: string): boolean {
        return /^https:\/\/res\.cloudinary\.com\//.test(url);
    }

    private static assertCloudinary(url: string): void {
        if (!this.isCloudinaryUrl(url)) {
            throw new Error("Le fichier doit provenir de Cloudinary");
        }
    }

    private static getExtension(url: string): string {
        const cleanUrl = url.split("?")[0];
        const parts = cleanUrl?.split(".");
        return parts?.pop()?.toLowerCase() ?? "";
    }

    private static async getMime(url: string): Promise<string> {
        const response = await fetch(url, { method: "HEAD" });
        if (!response.ok) {
            throw new Error("Impossible de vérifier le fichier Cloudinary");
        }
        const mime = response.headers.get("content-type");
        if (!mime) {
            throw new Error("MIME type introuvable");
        }
        return mime.toLowerCase();
    }

    private static extractPublicId(url: string): string | null {
        try {
            // Pattern robuste pour Cloudinary URLs
            const match = url.match(/\/upload\/(?:v\d+\/)?([^\/]+)\./);
            if (match && match[1]) {
                return match[1];
            }
            
            // Fallback
            const uploadIndex = url.indexOf('/upload/');
            if (uploadIndex === -1) return null;
            
            let remaining = url.substring(uploadIndex + 8);
            if (remaining.match(/^v\d+\//)) {
                remaining = remaining.substring(remaining.indexOf('/') + 1);
            }
            const dotIndex = remaining.indexOf('.');
            if (dotIndex !== -1) {
                remaining = remaining.substring(0, dotIndex);
            }
            const queryIndex = remaining.indexOf('?');
            if (queryIndex !== -1) {
                remaining = remaining.substring(0, queryIndex);
            }
            
            return remaining || null;
        } catch {
            return null;
        }
    }

    private static async fileExists(publicId: string): Promise<boolean> {
        try {
            const result = await cloudinary.api.resource(publicId);
            return !!result;
        } catch {
            return false;
        }
    }

    // ─────────────────────────────────────────────
    // VALIDATION - MÉTHODES PRIVÉES DE BASE
    // ─────────────────────────────────────────────

    private static async validate(
        url: string,
        allowedExt: string[],
        mimePrefix: string
    ): Promise<string> {
        this.assertCloudinary(url);
        
        const extension = this.getExtension(url);
        if (extension && !allowedExt.includes(extension)) {
            throw new Error(`Extension non autorisée : ${extension}`);
        }
        
        const mime = await this.getMime(url);
        if (!mime.startsWith(mimePrefix)) {
            throw new Error(`Type MIME invalide : ${mime}`);
        }
        
        return url;
    }

    public static async validateAndCheck(
        url: string,
        allowedExt: string[],
        mimePrefix: string
    ): Promise<string> {
        this.assertCloudinary(url);
        
        const extension = this.getExtension(url);
        if (extension && !allowedExt.includes(extension)) {
            throw new Error(`Extension non autorisée : ${extension}`);
        }
        
        const mime = await this.getMime(url);
        if (!mime.startsWith(mimePrefix) && mime !== mimePrefix) {
            throw new Error(`Type MIME invalide : ${mime}`);
        }
        
        const publicId = this.extractPublicId(url);
        if (publicId) {
            const exists = await this.fileExists(publicId);
            if (!exists) {
                throw new Error("Le fichier n'existe pas sur Cloudinary");
            }
        }
        
        return url;
    }

    // ─────────────────────────────────────────────
    // VALIDATEURS PUBLICS
    // ─────────────────────────────────────────────

    public static async validateImage(
        url: string | null | undefined,
        checkExists: boolean = false  // ← Changé à false par défaut
    ): Promise<string | null> {
        if (!url) return null;
        if (checkExists) {
            return this.validateAndCheck(url, this.IMAGE_EXT, "image/");
        }
        return this.validate(url, this.IMAGE_EXT, "image/");
    }

    public static async validateVideo(
        url: string | null | undefined,
        checkExists: boolean = false  // ← Changé à false par défaut
    ): Promise<string | null> {
        if (!url) return null;
        if (checkExists) {
            return this.validateAndCheck(url, this.VIDEO_EXT, "video/");
        }
        return this.validate(url, this.VIDEO_EXT, "video/");
    }

    public static async validatePdf(
        url: string | null | undefined,
        checkExists: boolean = false
    ): Promise<string | null> {
        if (!url) return null;
        if (checkExists) {
            return this.validateAndCheck(url, this.PDF_EXT, "application/pdf");
        }
        return this.validate(url, this.PDF_EXT, "application/pdf");
    }

    public static async validateAudio(
        url: string | null | undefined,
        checkExists: boolean = false
    ): Promise<string | null> {
        if (!url) return null;
        if (checkExists) {
            return this.validateAndCheck(url, this.AUDIO_EXT, "audio/");
        }
        return this.validate(url, this.AUDIO_EXT, "audio/");
    }

    public static async validateDocument(
        url: string | null | undefined,
        checkExists: boolean = false
    ): Promise<string | null> {
        if (!url) return null;
        this.assertCloudinary(url);
        
        const extension = this.getExtension(url);
        if (extension && !this.DOCUMENT_EXT.includes(extension)) {
            throw new Error("Format de document non autorisé");
        }
        
        if (checkExists) {
            const publicId = this.extractPublicId(url);
            if (publicId && !(await this.fileExists(publicId))) {
                throw new Error("Le fichier n'existe pas sur Cloudinary");
            }
        }
        
        return url;
    }

    public static async validateSupport(
        type: string,
        url: string | null | undefined,
        checkExists: boolean = false
    ): Promise<string | null> {
        if (!url) return null;

        switch (type) {
            case "VIDEO":
                return this.validateVideo(url, checkExists);
            case "PDF":
                return this.validatePdf(url, checkExists);
            case "AUDIO":
                return this.validateAudio(url, checkExists);
            case "SLIDES":
            case "PPT":
            case "PPTX":
                return this.validateDocument(url, checkExists);
            case "IMAGE":
                return this.validateImage(url, checkExists);
            case "TEXTE":
            case "EXERCICE_PRATIQUE":
                return url;
            default:
                throw new Error("Type de support non supporté");
        }
    }
}