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

    // Mapping des extensions vers les MIME types
    private static readonly MIME_MAP: Record<string, string> = {
        'mp4': 'video/mp4',
        'webm': 'video/webm',
        'mov': 'video/quicktime',
        'ogg': 'video/ogg',
        'avi': 'video/x-msvideo',
        'pdf': 'application/pdf',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png',
        'webp': 'image/webp',
        'svg': 'image/svg+xml',
        'gif': 'image/gif',
        'mp3': 'audio/mpeg',
        'wav': 'audio/wav',
        'm4a': 'audio/mp4',
        'aac': 'audio/aac',
        'flac': 'audio/flac',
        'ppt': 'application/vnd.ms-powerpoint',
        'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'doc': 'application/msword',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'odp': 'application/vnd.oasis.opendocument.presentation'
    };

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

    // ✅ CORRECTION IMPORTANTE : Utiliser 'image' au lieu de 'auto' pour les PDF
    public static async uploadPdf(
        file: string | Buffer,
        options?: UploadApiOptions
    ): Promise<CloudinaryUploadResult> {
        const isBuffer = file instanceof Buffer;
        const uploadOptions = {
            resource_type: "image" as const,  // ← Changé de 'auto' à 'image'
            allowed_formats: this.PDF_EXT,
            format: "pdf",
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

    private static extractPublicId(url: string): string | null {
        try {
            // Pattern amélioré pour extraire le publicId
            const match = url.match(/\/upload\/(?:v\d+\/)?([^\/\?#]+)(?:\.\w+)?/);
            if (match && match[1]) {
                return match[1];
            }
            return null;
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
    // VALIDATION - MÉTHODES DE BASE
    // ─────────────────────────────────────────────

    /**
     * Validation basique basée sur l'URL et l'extension uniquement
     */
    private static async validateBasic(
        url: string,
        allowedExt: string[]
    ): Promise<string> {
        this.assertCloudinary(url);
        
        const extension = this.getExtension(url);
        if (extension && !allowedExt.includes(extension)) {
            throw new Error(`Extension non autorisée : ${extension}. Extensions autorisées: ${allowedExt.join(', ')}`);
        }
        
        return url;
    }

    /**
     * Validation complète avec vérification sur Cloudinary
     */
    private static async validateFull(
        url: string,
        allowedExt: string[]
    ): Promise<string> {
        this.assertCloudinary(url);
        
        const extension = this.getExtension(url);
        if (extension && !allowedExt.includes(extension)) {
            throw new Error(`Extension non autorisée : ${extension}`);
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
        fullValidation: boolean = false
    ): Promise<string | null> {
        if (!url) return null;
        
        if (fullValidation) {
            return this.validateFull(url, this.IMAGE_EXT);
        }
        return this.validateBasic(url, this.IMAGE_EXT);
    }

    public static async validateVideo(
        url: string | null | undefined,
        fullValidation: boolean = false
    ): Promise<string | null> {
        if (!url) return null;
        
        if (fullValidation) {
            return this.validateFull(url, this.VIDEO_EXT);
        }
        return this.validateBasic(url, this.VIDEO_EXT);
    }

    public static async validatePdf(
        url: string | null | undefined,
        fullValidation: boolean = false
    ): Promise<string | null> {
        if (!url) return null;
        
        if (fullValidation) {
            return this.validateFull(url, this.PDF_EXT);
        }
        return this.validateBasic(url, this.PDF_EXT);
    }

    public static async validateAudio(
        url: string | null | undefined,
        fullValidation: boolean = false
    ): Promise<string | null> {
        if (!url) return null;
        
        if (fullValidation) {
            return this.validateFull(url, this.AUDIO_EXT);
        }
        return this.validateBasic(url, this.AUDIO_EXT);
    }

    public static async validateDocument(
        url: string | null | undefined,
        fullValidation: boolean = false
    ): Promise<string | null> {
        if (!url) return null;
        this.assertCloudinary(url);
        
        const extension = this.getExtension(url);
        if (extension && !this.DOCUMENT_EXT.includes(extension)) {
            throw new Error(`Format de document non autorisé : ${extension}`);
        }
        
        if (fullValidation) {
            const publicId = this.extractPublicId(url);
            if (publicId && !(await this.fileExists(publicId))) {
                throw new Error("Le fichier n'existe pas sur Cloudinary");
            }
        }
        
        return url;
    }

    /**
     * Validation principale pour les supports
     * @param type - Type de support (VIDEO, PDF, etc.)
     * @param url - URL Cloudinary
     * @param fullValidation - false par défaut (recommandé pour les performances)
     */
    public static async validateSupport(
        type: string,
        url: string | null | undefined,
        fullValidation: boolean = false
    ): Promise<string | null> {
        if (!url) return null;

        switch (type) {
            case "VIDEO":
                return this.validateVideo(url, fullValidation);
            case "PDF":
                return this.validatePdf(url, fullValidation);
            case "AUDIO":
                return this.validateAudio(url, fullValidation);
            case "SLIDES":
            case "PPT":
            case "PPTX":
                return this.validateDocument(url, fullValidation);
            case "IMAGE":
                return this.validateImage(url, fullValidation);
            case "TEXTE":
            case "EXERCICE_PRATIQUE":
                return url;
            default:
                throw new Error(`Type de support non supporté : ${type}`);
        }
    }

    /**
     * Validation synchrone ultra-rapide (sans appel API)
     */
    public static validateSupportSync(type: string, url: string | null | undefined): string | null {
        if (!url) return null;
        
        if (!this.isCloudinaryUrl(url)) {
            throw new Error("Le fichier doit provenir de Cloudinary");
        }
        
        const extension = this.getExtension(url);
        
        switch (type) {
            case "VIDEO":
                if (extension && !this.VIDEO_EXT.includes(extension)) {
                    throw new Error(`Extension vidéo non autorisée : ${extension}`);
                }
                break;
            case "PDF":
                if (extension && !this.PDF_EXT.includes(extension)) {
                    throw new Error(`Extension PDF non autorisée : ${extension}`);
                }
                break;
            case "AUDIO":
                if (extension && !this.AUDIO_EXT.includes(extension)) {
                    throw new Error(`Extension audio non autorisée : ${extension}`);
                }
                break;
            case "IMAGE":
                if (extension && !this.IMAGE_EXT.includes(extension)) {
                    throw new Error(`Extension image non autorisée : ${extension}`);
                }
                break;
            case "SLIDES":
            case "PPT":
            case "PPTX":
                if (extension && !this.DOCUMENT_EXT.includes(extension)) {
                    throw new Error(`Extension document non autorisée : ${extension}`);
                }
                break;
        }
        
        return url;
    }
}