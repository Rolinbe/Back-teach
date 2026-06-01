// infrastructure/media/cloudinary.validator.ts

export class CloudinaryValidator {

  // ─────────────────────────────
  // CONFIG
  // ─────────────────────────────

  private static IMAGE_EXT = ["jpg", "jpeg", "png", "webp", "svg"];
  private static VIDEO_EXT = ["mp4", "webm", "mov", "ogg"];
  private static PDF_EXT = ["pdf"];

  // ─────────────────────────────
  // CLOUDINARY CHECK
  // ─────────────────────────────
  private static isCloudinaryUrl(url: string): boolean {
    return /^https:\/\/res\.cloudinary\.com\//.test(url);
  }

  private static assertCloudinary(url: string): void {
    if (!this.isCloudinaryUrl(url)) {
      throw new Error("URL doit être une ressource Cloudinary");
    }
  }

  // ─────────────────────────────
  // EXTENSION SAFE EXTRACTION
  // ─────────────────────────────
  private static getExtension(url: string): string {
    const match = url.match(/\.([a-zA-Z0-9]{3,5})(\?|$)/);
    return match?.[1]?.toLowerCase() ?? "";
  }

  // ─────────────────────────────
  // OPTIONAL MIME CHECK (SECURITY LAYER)
  // ─────────────────────────────
  private static async getMime(url: string): Promise<string> {
    const response = await fetch(url, { method: "HEAD" });

    const mime = response.headers.get("content-type");

    if (!mime) {
      throw new Error("Impossible de détecter le MIME type");
    }

    return mime;
  }

  // ─────────────────────────────
  // GENERIC VALIDATION CORE
  // ─────────────────────────────
  private static async validate(
    url: string,
    allowedExt: string[],
    allowedMimePrefix: string
  ): Promise<string> {

    this.assertCloudinary(url);

    const ext = this.getExtension(url);

    // extension check (soft fail if Cloudinary strips extension)
    if (ext && !allowedExt.includes(ext)) {
      throw new Error(`Extension non autorisée: ${ext}`);
    }

    // MIME CHECK (strict & awaited → FIX IMPORTANT)
    const mime = await this.getMime(url);

    if (!mime.startsWith(allowedMimePrefix)) {
      throw new Error(`MIME invalide: ${mime}`);
    }

    return url;
  }

  // ─────────────────────────────
  // IMAGE
  // ─────────────────────────────
  static async validateImage(url: string | null | undefined): Promise<string | null> {
    if (!url) return null;
    return this.validate(url, this.IMAGE_EXT, "image/");
  }

  // ─────────────────────────────
  // VIDEO
  // ─────────────────────────────
  static async validateVideo(url: string | null | undefined): Promise<string | null> {
    if (!url) return null;
    return this.validate(url, this.VIDEO_EXT, "video/");
  }

  // ─────────────────────────────
  // PDF
  // ─────────────────────────────
  static async validatePdf(url: string | null | undefined): Promise<string | null> {
    if (!url) return null;
    return this.validate(url, this.PDF_EXT, "application/pdf");
  }
}